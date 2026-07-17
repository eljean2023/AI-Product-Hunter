import { SubscriptionPlanCode } from "../../generated/prisma/client";

// Fixed business limits, not admin-configurable data — kept as a constant map instead of a
// SubscriptionPlan DB column so enforcing/changing them never requires a migration.
// `null` means unlimited.
const PRODUCT_LIMITS: Record<SubscriptionPlanCode, number | null> = {
  [SubscriptionPlanCode.FREE]: null,
  [SubscriptionPlanCode.STARTER]: 100,
  [SubscriptionPlanCode.PROFESSIONAL]: null,
};

export function getProductLimitForPlan(planCode: SubscriptionPlanCode | string): number | null {
  return PRODUCT_LIMITS[planCode as SubscriptionPlanCode] ?? null;
}

// Flat cap for an active trial, independent of subscriptionPlanCode (trial companies sit on
// FREE, whose own limit above is null/unlimited — that's for post-trial free access, not trial).
export const TRIAL_PRODUCT_LIMIT = 100;
