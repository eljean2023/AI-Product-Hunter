import { ActivityType, LeadStatus, Prisma, type Lead } from "../../generated/prisma/client";
import { buildIntentAnalysis, calculateLeadScore, deriveAiAnalysis, deriveLeadStatus, HOT_LEAD_SCORE_THRESHOLD } from "./scoring";
import { getNextAvailableHourInTimeZone } from "../datetime/timezone";
import { notifyHotLead, notifyDemoBooked } from "../notifications/send";
import { emitTenantNotification } from "../tenant-notifications/emit";

// Every authenticated ingestion path (manual entry, CSV import, public webhook/embed-form)
// should purge a company's onboarding sample leads the moment its first real lead lands,
// exactly like app/api/v1/sales/assistant/route.ts already does for the chatbot widget.
export async function purgeDemoLeadsIfNeeded(tx: Prisma.TransactionClient, companyId: string): Promise<void> {
  const demoLeadCount = await tx.lead.count({ where: { companyId, isDemo: true } });
  if (demoLeadCount > 0) {
    await tx.lead.deleteMany({ where: { companyId, isDemo: true } });
  }
}

// Scoped to the company (never a global uniqueness check — the same person can be a lead at
// two different customers' companies) and checked on email OR phone, either one matching is
// enough to call it the same person. Shared by both the manual "+ Add Lead" action and the CSV
// importer so the two ingestion paths can never disagree about what counts as a duplicate.
export async function findDuplicateLead(
  tx: Prisma.TransactionClient,
  companyId: string,
  email: string,
  phone: string,
): Promise<Lead | null> {
  return tx.lead.findFirst({ where: { companyId, OR: [{ email }, { phone }] } });
}

export interface CreateLeadInput {
  companyId: string;
  name: string;
  email: string;
  phone: string;
  nicho: string;
  companyName?: string | null;
  message: string;
  source: string;
  // Manual entry lets a rep pick the pipeline stage directly instead of deriving it purely
  // from the score — when supplied, this wins over deriveLeadStatus()'s result.
  statusOverride?: LeadStatus;
  purgeDemoLeads?: boolean;
}

// Shared create/score/log pipeline behind every new lead-ingestion path (manual, CSV import,
// public webhook/embed-form). Mirrors the logic in app/api/v1/sales/assistant/route.ts so a
// lead looks the same (score, AI analysis, activity log) no matter how it entered the system.
export async function createLeadRecord(tx: Prisma.TransactionClient, input: CreateLeadInput): Promise<Lead> {
  if (input.purgeDemoLeads) {
    await purgeDemoLeadsIfNeeded(tx, input.companyId);
  }

  const { score, matchedKeywords } = calculateLeadScore(input.nicho, input.message);
  const status = input.statusOverride ?? deriveLeadStatus(score);
  const { clientIntent, recommendedAction, confidenceScore } = deriveAiAnalysis(status, matchedKeywords);

  let scheduledDate: Date | null = null;
  if (status === LeadStatus.CITA_AGENDADA) {
    const company = await tx.company.findUnique({ where: { id: input.companyId }, select: { timezone: true } });
    scheduledDate = getNextAvailableHourInTimeZone(new Date(), company?.timezone ?? "UTC");
  }
  const intentAnalysis = buildIntentAnalysis(input.nicho, score, matchedKeywords);

  const createdLead = await tx.lead.create({
    data: {
      companyId: input.companyId,
      name: input.name,
      email: input.email,
      phone: input.phone,
      nicho: input.nicho,
      companyName: input.companyName ?? null,
      message: input.message,
      source: input.source,
      leadScore: score,
      intentAnalysis,
      clientIntent,
      recommendedAction,
      confidenceScore,
      status,
      scheduledDate,
    },
  });

  await tx.leadScore.create({
    data: { leadId: createdLead.id, score, status, reason: intentAnalysis },
  });

  await tx.activityLog.create({
    data: {
      companyId: input.companyId,
      leadId: createdLead.id,
      type: ActivityType.LEAD_CREATED,
      message: `Lead "${createdLead.name}" was added via ${input.source}.`,
    },
  });

  if (createdLead.status === LeadStatus.CITA_AGENDADA) {
    await tx.activityLog.create({
      data: {
        companyId: input.companyId,
        leadId: createdLead.id,
        type: ActivityType.APPOINTMENT_SCHEDULED,
        message: `Demo appointment auto-scheduled for "${createdLead.name}".`,
      },
    });
  }

  return createdLead;
}

// Post-create side effects shared by every authenticated ingestion path (manual "+ Add Lead"
// and CSV import) — tenant "new lead" notification, the hot-lead alert fan-out (email/Slack/
// webhook/push) when the score clears the threshold, and the demo-booked alert when the lead
// auto-scheduled an appointment. Deliberately called AFTER the creating transaction has
// committed (never from inside it), same as the original createLeadAction did, since these do
// real network sends (email/Slack/webhook) that shouldn't hold a DB transaction open, and a
// failure here should never roll back a lead that was already saved.
export async function notifyLeadCreated(lead: Lead): Promise<void> {
  if (lead.companyId) {
    try {
      await emitTenantNotification({
        type: "LEAD_CREATED",
        companyId: lead.companyId,
        leadId: lead.id,
        metadata: { leadName: lead.name, nicho: lead.nicho },
      });
    } catch (err) {
      console.error("[leads] Lead-created notification failed:", err);
    }
  }

  if (lead.leadScore >= HOT_LEAD_SCORE_THRESHOLD) {
    try {
      await notifyHotLead({
        id: lead.id,
        name: lead.name,
        email: lead.email,
        nicho: lead.nicho,
        leadScore: lead.leadScore,
        companyId: lead.companyId,
      });
    } catch (err) {
      console.error("[leads] Hot lead notification failed:", err);
    }
  }

  if (lead.status === LeadStatus.CITA_AGENDADA && lead.scheduledDate) {
    try {
      await notifyDemoBooked({
        id: lead.id,
        name: lead.name,
        email: lead.email,
        nicho: lead.nicho,
        companyName: lead.companyName,
        scheduledDate: lead.scheduledDate,
        companyId: lead.companyId,
      });
    } catch (err) {
      console.error("[leads] Demo booking notification failed:", err);
    }
  }
}
