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
