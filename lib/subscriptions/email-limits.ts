import { SubscriptionPlanCode } from "../../generated/prisma/client";

// Fixed business limits, not admin-configurable data — kept as a constant map instead of a
// SubscriptionPlan DB column so enforcing/changing them never requires a migration, mirroring
// LEAD_LIMITS in limits.ts. Unlike LEAD_LIMITS this caps sends *per day*, not a running total —
// see getEmailUsageToday in lib/marketing/send-bulk-email.ts. `null` means unlimited.
const EMAIL_DAILY_LIMITS: Record<SubscriptionPlanCode, number | null> = {
  [SubscriptionPlanCode.FREE]: 10,
  [SubscriptionPlanCode.STARTER]: 50,
  [SubscriptionPlanCode.PROFESSIONAL]: 500,
};

export function getEmailDailyLimitForPlan(planCode: SubscriptionPlanCode | string): number | null {
  return EMAIL_DAILY_LIMITS[planCode as SubscriptionPlanCode] ?? EMAIL_DAILY_LIMITS[SubscriptionPlanCode.FREE];
}

// Flat cap for an active trial, independent of subscriptionPlanCode — matches the Starter cap,
// consistent with TRIAL_ACTIVE_FLAGS in features.ts giving an active trial full feature access.
export const TRIAL_EMAIL_DAILY_LIMIT = 50;
