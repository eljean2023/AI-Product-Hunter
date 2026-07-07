import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { SubscriptionStatus } from "../../../../generated/prisma/client";
import { ensureTrialExpired } from "../../../../lib/subscriptions/lifecycle";
import { emitPlatformEvent } from "../../../../lib/platform-events/emit";

// Vercel Cron sends this header on every invocation (configured in vercel.json); CRON_SECRET
// must be set in the project's environment variables. This is the first scheduled job in this
// codebase — trial expiry was previously only reconciled lazily, the next time a tenant loaded
// its own dashboard (see ensureTrialExpired's callers), which can't proactively alert anyone.
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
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
