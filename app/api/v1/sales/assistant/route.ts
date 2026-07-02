import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType } from "../../../../../generated/prisma/client";
import { leadIntakeSchema } from "../../../../../lib/leads/lead.schemas";
import {
  calculateLeadScore,
  deriveAiAnalysis,
  deriveLeadStatus,
  getNextAvailableHour,
} from "../../../../../lib/leads/scoring";
import { getOrCreateDemoCompany } from "../../../../../lib/leads/demo-company";
import { HOT_LEAD_SCORE_THRESHOLD } from "../../../../../lib/leads/queries";
import { notifyHotLead } from "../../../../../lib/notifications/send";

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = leadIntakeSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  const data = parsed.data;

  const { score, matchedKeywords } = calculateLeadScore(data.nicho, data.message);
  const status = deriveLeadStatus(score);
  const { clientIntent, recommendedAction, confidenceScore } = deriveAiAnalysis(status, matchedKeywords);
  const scheduledDate = status === "CITA_AGENDADA" ? getNextAvailableHour() : null;

  const intentAnalysis = `Niche "${data.nicho}" base weight applied. Detected ${matchedKeywords.length} buying-intent signal(s)${
    matchedKeywords.length > 0 ? ` (${matchedKeywords.join(", ")})` : ""
  }. Composite score: ${score}/100.`;

  try {
    const demoCompany = await getOrCreateDemoCompany();

    const lead = await prisma.$transaction(async (tx) => {
      const createdLead = await tx.lead.create({
        data: {
          companyId: demoCompany.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          nicho: data.nicho,
          companyName: data.companyName ?? null,
          message: data.message,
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
        data: {
          leadId: createdLead.id,
          score,
          status,
          reason: intentAnalysis,
        },
      });

      await tx.activityLog.create({
        data: {
          companyId: demoCompany.id,
          leadId: createdLead.id,
          type: ActivityType.LEAD_CREATED,
          message: `Lead "${createdLead.name}" submitted the public intake form.`,
        },
      });

      return createdLead;
    });

    if (score >= HOT_LEAD_SCORE_THRESHOLD) {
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
        console.error("[sales-assistant] Hot lead notification failed:", err);
      }
    }

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error("[sales-assistant] Failed to persist lead:", err);
    return NextResponse.json({ error: "Failed to synchronize lead with the database." }, { status: 500 });
  }
}
