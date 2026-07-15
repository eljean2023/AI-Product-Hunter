import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType, Prisma } from "../../../../../generated/prisma/client";
import { leadIntakeSchema } from "../../../../../lib/leads/lead.schemas";
import { buildIntentAnalysis, calculateLeadScore, deriveAiAnalysis, deriveLeadStatus } from "../../../../../lib/leads/scoring";
import { getNextAvailableHourInTimeZone } from "../../../../../lib/datetime/timezone";
import { getOrCreateDemoCompany } from "../../../../../lib/leads/demo-company";
import { HOT_LEAD_SCORE_THRESHOLD, getLeadUsage } from "../../../../../lib/leads/queries";
import { notifyHotLead, notifyDemoBooked } from "../../../../../lib/notifications/send";
import { checkRateLimit, getClientIp } from "../../../../../lib/leads/rate-limit";
import { resolveCompanyIdFromApiKey } from "../../../../../lib/auth/api-key";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 60) } },
    );
  }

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

  // Honeypot tripped: a bot filled a field real users never see. Report success (with a
  // plausible-shaped, never-persisted lead) so the bot gets no signal to adjust its
  // behavior, without ever touching the database.
  if (data.website) {
    console.warn(`[sales-assistant] Honeypot triggered from ip=${ip}; discarding submission.`);
    return NextResponse.json(
      {
        lead: {
          leadScore: 0,
          status: "PENDIENTE",
          scheduledDate: null,
          intentAnalysis: "",
          clientIntent: null,
          recommendedAction: null,
          confidenceScore: null,
        },
      },
      { status: 201 },
    );
  }

  // A caller authenticated with a per-tenant API key is submitting a real lead for that
  // company; without one, this is the public marketing-site widget, which has no
  // authenticated tenant to attach to and falls back to the shared demo company.
  const apiKey = request.headers.get("x-api-key");
  let companyId: string;
  let companyTimezone = "UTC";
  let isLiveTenantSubmission = false;
  if (apiKey) {
    const resolution = await resolveCompanyIdFromApiKey(apiKey);
    if (!resolution.ok) {
      if (resolution.reason === "workspace_disabled") {
        return NextResponse.json(
          { error: "This workspace's plan does not include API access. Upgrade your plan to use the Live Lead Ingestion API." },
          { status: 403 },
        );
      }
      return NextResponse.json({ error: "Invalid or revoked API key." }, { status: 401 });
    }
    companyId = resolution.companyId;
    isLiveTenantSubmission = true;
  } else {
    const demoCompany = await getOrCreateDemoCompany();
    companyId = demoCompany.id;
    companyTimezone = demoCompany.timezone;
  }

  if (isLiveTenantSubmission) {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { subscriptionPlanCode: true, timezone: true },
    });
    companyTimezone = company?.timezone ?? "UTC";
    const usage = await getLeadUsage(companyId, company?.subscriptionPlanCode ?? "FREE");
    if (usage.isAtLimit) {
      return NextResponse.json(
        {
          error: `You have reached your Starter plan limit (${usage.limit} leads). Upgrade to Professional for unlimited leads.`,
        },
        { status: 403 },
      );
    }
  }

  const { score, matchedKeywords } = calculateLeadScore(data.nicho, data.message);
  const status = deriveLeadStatus(score);
  const { clientIntent, recommendedAction, confidenceScore } = deriveAiAnalysis(status, matchedKeywords);
  const scheduledDate = status === "CITA_AGENDADA" ? getNextAvailableHourInTimeZone(new Date(), companyTimezone) : null;
  const intentAnalysis = buildIntentAnalysis(data.nicho, score, matchedKeywords);

  try {
    const lead = await prisma.$transaction(async (tx) => {
      // First real lead for this tenant: wipe the onboarding sample data before it can
      // mix with (and inflate the stats of) actual pipeline data.
      if (isLiveTenantSubmission) {
        const demoLeadCount = await tx.lead.count({ where: { companyId, isDemo: true } });
        if (demoLeadCount > 0) {
          await tx.lead.deleteMany({ where: { companyId, isDemo: true } });
        }
      }

      const createdLead = await tx.lead.create({
        data: {
          companyId,
          name: data.name,
          email: data.email,
          phone: data.phone,
          nicho: data.nicho,
          companyName: data.companyName ?? null,
          message: data.message,
          source: isLiveTenantSubmission ? "API" : "Chatbot Widget",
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
          companyId,
          leadId: createdLead.id,
          type: ActivityType.LEAD_CREATED,
          message: `Lead "${createdLead.name}" submitted the public intake form.`,
        },
      });

      if (createdLead.status === "CITA_AGENDADA") {
        await tx.activityLog.create({
          data: {
            companyId,
            leadId: createdLead.id,
            type: ActivityType.APPOINTMENT_SCHEDULED,
            message: `Demo appointment auto-scheduled for "${createdLead.name}".`,
          },
        });
      }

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
        console.error("[sales-assistant] Demo booking notification failed:", err);
      }
    }

    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    logLeadPersistenceFailure(err);
    return NextResponse.json({ error: "Failed to synchronize lead with the database." }, { status: 500 });
  }
}

// The client only ever sees the generic message above — surfacing DB internals to a
// public, unauthenticated endpoint would leak infrastructure details. This function is
// where the *real* diagnosis belongs, structured so it's actually greppable in production
// log aggregation instead of buried inside a stringified Error object. Each branch below
// maps to a distinct, actionable root cause rather than one generic "DB broke" log line.
function logLeadPersistenceFailure(err: unknown): void {
  if (!process.env.DATABASE_URL) {
    console.error(
      "[sales-assistant] DATABASE_URL is not set in this environment — the database adapter " +
        "has nothing to connect to and falls back to a default local address. Set DATABASE_URL " +
        "in your hosting provider's environment variables (see README.md) and redeploy.",
    );
    return;
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error(
      "[sales-assistant] Database unreachable — DATABASE_URL is set but the database could not " +
        "be reached (check host/port/credentials, and that the database server is running/allows " +
        "connections from this environment):",
      { message: err.message, errorCode: err.errorCode },
    );
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2021") {
      console.error(
        "[sales-assistant] Database is reachable but a required table is missing — migrations " +
          "were never applied to this database. Run `prisma migrate deploy` against DATABASE_URL.",
        { code: err.code, message: err.message, meta: err.meta },
      );
      return;
    }

    console.error("[sales-assistant] Prisma request error while persisting lead:", {
      code: err.code,
      message: err.message,
      meta: err.meta,
    });
    return;
  }

  console.error("[sales-assistant] Failed to persist lead:", err);
}
