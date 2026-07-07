import { prisma } from "../prisma";
import { SubscriptionPlanCode, SubscriptionStatus } from "../../generated/prisma/client";

// CANCELLED/SUSPENDED webhooks intentionally leave the plan code alone so getCompanyFeatureFlags'
// grace period (access until currentPeriodEnd) works — but nothing else ever revisits the row
// once that date passes. This lazily collapses it to FREE the next time the tenant loads the
// dashboard, instead of requiring a scheduled job. The where-clause re-asserts the just-read
// status/date so a concurrent webhook (reactivation, late payment) racing this can't be
// clobbered — updateMany matches zero rows if the state already moved on.
export async function ensureGracePeriodExpired(companyId: string): Promise<void> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionStatus: true, subscriptionPlanCode: true, currentPeriodEnd: true },
  });
  if (!company) return;

  const inGraceStatus = company.subscriptionStatus === SubscriptionStatus.CANCELED || company.subscriptionStatus === SubscriptionStatus.PAST_DUE;
  const gracePeriodOver = !!company.currentPeriodEnd && company.currentPeriodEnd.getTime() <= Date.now();
  if (!inGraceStatus || !gracePeriodOver || company.subscriptionPlanCode === SubscriptionPlanCode.FREE) return;

  await prisma.company.updateMany({
    where: { id: companyId, subscriptionStatus: company.subscriptionStatus, currentPeriodEnd: { lte: new Date() } },
    data: { subscriptionPlanCode: SubscriptionPlanCode.FREE, subscriptionStatus: SubscriptionStatus.EXPIRED },
  });
}

// Same lazy-reconciliation shape as ensureGracePeriodExpired above, for the trial's own dated
// expiry: once a TRIAL company's trialEndsAt has passed, collapse it to FREE/EXPIRED so it picks
// up the locked (FREE_TIER_FLAGS) experience on its next load instead of requiring a scheduled
// job. The where-clause re-asserts the just-read trialEndsAt so a concurrent Super Admin action
// (extend/reset) racing this can't be clobbered — updateMany matches zero rows if it already moved on.
// Returns whether this call actually flipped the company (vs. it already being expired, still
// within its trial, or not on TRIAL at all) — used by the platform-events cron sweep to know
// which companies to emit TRIAL_EXPIRED for, without duplicating the eligibility check above.
export async function ensureTrialExpired(companyId: string): Promise<boolean> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionStatus: true, trialEndsAt: true },
  });
  if (!company) return false;

  const trialOver =
    company.subscriptionStatus === SubscriptionStatus.TRIAL &&
    !!company.trialEndsAt &&
    company.trialEndsAt.getTime() <= Date.now();
  if (!trialOver) return false;

  const result = await prisma.company.updateMany({
    where: { id: companyId, subscriptionStatus: SubscriptionStatus.TRIAL, trialEndsAt: company.trialEndsAt },
    data: { subscriptionStatus: SubscriptionStatus.EXPIRED, subscriptionPlanCode: SubscriptionPlanCode.FREE },
  });
  return result.count > 0;
}
