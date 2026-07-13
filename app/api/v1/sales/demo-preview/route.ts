import { NextRequest, NextResponse } from "next/server";
import { leadIntakeSchema } from "../../../../../lib/leads/lead.schemas";
import { buildIntentAnalysis, calculateLeadScore, deriveAiAnalysis, deriveLeadStatus } from "../../../../../lib/leads/scoring";
import { getNextAvailableHourInTimeZone } from "../../../../../lib/datetime/timezone";
import { checkRateLimit, getClientIp } from "../../../../../lib/leads/rate-limit";

// Backs the marketing page's "Try Demo" button ONLY. Deliberately never touches Prisma and
// never calls notifyHotLead/notifyDemoBooked — those are what sent a real "Demo booked" email
// to the admin inbox for every "Try Demo" click before this route existed (see
// /api/v1/sales/assistant, which real leads still use and which this route must never call
// into). Reuses the same pure scoring functions so the demo shows a realistic result without
// creating a Lead row, an ActivityLog entry, or any notification.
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
  const { score, matchedKeywords } = calculateLeadScore(data.nicho, data.message);
  const status = deriveLeadStatus(score);
  const { clientIntent, recommendedAction, confidenceScore } = deriveAiAnalysis(status, matchedKeywords);
  const scheduledDate = status === "CITA_AGENDADA" ? getNextAvailableHourInTimeZone(new Date(), "UTC") : null;
  const intentAnalysis = buildIntentAnalysis(data.nicho, score, matchedKeywords);

  return NextResponse.json(
    {
      lead: {
        id: "demo-preview",
        leadScore: score,
        status,
        scheduledDate,
        intentAnalysis,
        clientIntent,
        recommendedAction,
        confidenceScore,
      },
    },
    { status: 201 },
  );
}
