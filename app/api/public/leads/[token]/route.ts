import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { LeadChannelType, Prisma } from "../../../../../generated/prisma/client";
import { externalLeadPayloadSchema } from "../../../../../lib/leads/lead.schemas";
import { normalizeExternalLeadPayload } from "../../../../../lib/leads/ingest-normalize";
import { createLeadRecord } from "../../../../../lib/leads/create-lead";
import { getCompanyFeatureFlags } from "../../../../../lib/subscriptions/features";
import { getLeadUsage, HOT_LEAD_SCORE_THRESHOLD } from "../../../../../lib/leads/queries";
import { notifyHotLead, notifyDemoBooked } from "../../../../../lib/notifications/send";
import { checkRateLimit, getClientIp } from "../../../../../lib/leads/rate-limit";

// Single public ingestion endpoint behind a per-company, per-channel token — serves both the
// embeddable website form (app/dashboard/settings/_components/lead-ingestion-settings.tsx's
// generated snippet) and generic webhooks (Zapier, a CRM's outgoing webhook, Facebook Lead Ads
// via a middleware). The two only differ in framing/docs; the token's LeadChannelType decides
// what shows up in the new Lead.source column.
export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const ip = getClientIp(request.headers);
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 60) } },
    );
  }

  const channel = await prisma.leadChannel.findUnique({ where: { token } });
  if (!channel || !channel.isEnabled) {
    return NextResponse.json({ error: "Invalid or disabled ingestion endpoint." }, { status: 401 });
  }

  const flags = await getCompanyFeatureFlags(channel.companyId);
  if (!flags.leadManagement) {
    return NextResponse.json({ error: "Lead ingestion is not enabled for this account." }, { status: 403 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const normalized = normalizeExternalLeadPayload(rawBody);
  const parsed = externalLeadPayloadSchema.safeParse(normalized);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }
  const data = parsed.data;

  const company = await prisma.company.findUnique({
    where: { id: channel.companyId },
    select: { subscriptionPlanCode: true },
  });
  const usage = await getLeadUsage(channel.companyId, company?.subscriptionPlanCode ?? "FREE");
  if (usage.isAtLimit) {
    return NextResponse.json(
      { error: `Plan lead limit reached (${usage.limit} leads). Upgrade for unlimited leads.` },
      { status: 403 },
    );
  }

  const source = channel.type === LeadChannelType.EMBED_FORM ? "Website Form" : "Webhook";

  try {
    const lead = await prisma.$transaction((tx) =>
      createLeadRecord(tx, {
        companyId: channel.companyId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        nicho: data.nicho,
        companyName: data.companyName,
        message: data.message,
        source,
        purgeDemoLeads: true,
      }),
    );

    await prisma.leadChannel.update({ where: { id: channel.id }, data: { lastUsedAt: new Date() } });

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
        console.error("[public-leads] Hot lead notification failed:", err);
      }
    }

    if (lead.status === "CITA_AGENDADA" && lead.scheduledDate) {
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
        console.error("[public-leads] Demo booking notification failed:", err);
      }
    }

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    logLeadPersistenceFailure(err);
    return NextResponse.json({ error: "Failed to synchronize lead with the database." }, { status: 500 });
  }
}

// Mirrors app/api/v1/sales/assistant/route.ts's structured diagnosis: the client only ever
// sees the generic message above, but this makes the actual root cause greppable in logs.
function logLeadPersistenceFailure(err: unknown): void {
  if (!process.env.DATABASE_URL) {
    console.error("[public-leads] DATABASE_URL is not set in this environment.");
    return;
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error("[public-leads] Database unreachable:", { message: err.message, errorCode: err.errorCode });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    console.error("[public-leads] Prisma request error while persisting lead:", {
      code: err.code,
      message: err.message,
      meta: err.meta,
    });
    return;
  }

  console.error("[public-leads] Failed to persist lead:", err);
}
