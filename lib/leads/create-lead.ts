import { ActivityType, LeadStatus, Prisma, type Lead } from "../../generated/prisma/client";
import { buildIntentAnalysis, calculateLeadScore, deriveAiAnalysis, deriveLeadStatus } from "./scoring";
import { getNextAvailableHourInTimeZone } from "../datetime/timezone";

// Every authenticated ingestion path (manual entry, CSV import, public webhook/embed-form)
// should purge a company's onboarding sample leads the moment its first real lead lands,
// exactly like app/api/v1/sales/assistant/route.ts already does for the chatbot widget.
export async function purgeDemoLeadsIfNeeded(tx: Prisma.TransactionClient, companyId: string): Promise<void> {
  const demoLeadCount = await tx.lead.count({ where: { companyId, isDemo: true } });
  if (demoLeadCount > 0) {
    await tx.lead.deleteMany({ where: { companyId, isDemo: true } });
  }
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
