import { SubscriptionPlanCode } from "../../generated/prisma/client";

// Fixed business limits, not admin-configurable data — kept as a constant map instead of a
// SubscriptionPlan DB column so enforcing/changing them never requires a migration.
// `null` means unlimited.
const LEAD_LIMITS: Record<SubscriptionPlanCode, number | null> = {
  [SubscriptionPlanCode.FREE]: null,
  [SubscriptionPlanCode.STARTER]: 100,
  [SubscriptionPlanCode.PROFESSIONAL]: null,
};

export function getLeadLimitForPlan(planCode: SubscriptionPlanCode | string): number | null {
  return LEAD_LIMITS[planCode as SubscriptionPlanCode] ?? null;
}
