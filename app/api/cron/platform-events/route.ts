import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { SubscriptionStatus } from "../../../../generated/prisma/client";
import { ensureTrialExpired } from "../../../../lib/subscriptions/lifecycle";
import { emitPlatformEvent } from "../../../../lib/platform-events/emit";

// Constant-time compare so a timing side-channel can't be used to guess CRON_SECRET one
// byte at a time. Also guards mismatched lengths, which timingSafeEqual itself throws on.
function isAuthorizedCronRequest(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  // Fail closed: an unset secret must never make every request "authorized" (which
  // `authHeader !== "Bearer undefined"` would do if a caller literally sent that string).
  if (!secret) return false;
  if (!authHeader) return false;

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(authHeader);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

// Vercel Cron sends this header on every invocation (configured in vercel.json); CRON_SECRET
// must be set in the project's environment variables. This is the first scheduled job in this
// codebase — trial expiry was previously only reconciled lazily, the next time a tenant loaded
// its own dashboard (see ensureTrialExpired's callers), which can't proactively alert anyone.
export async function GET(request: NextRequest) {
  if (!isAuthorizedCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const candidates = await prisma.company.findMany({
    where: { subscriptionStatus: SubscriptionStatus.TRIAL, trialEndsAt: { lte: new Date() } },
    select: { id: true, name: true },
  });

  let expiredCount = 0;
  for (const company of candidates) {
    const didExpire = await ensureTrialExpired(company.id);
    if (didExpire) {
      expiredCount += 1;
      await emitPlatformEvent({
        type: "TRIAL_EXPIRED",
        companyId: company.id,
        metadata: { companyName: company.name },
      });
    }
  }

  return NextResponse.json({ ok: true, checked: candidates.length, expired: expiredCount });
}
