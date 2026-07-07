import type { SubscriptionPlan } from "../../generated/prisma/client";

export type PlanDirection = "UPGRADED" | "DOWNGRADED" | "UNCHANGED";

export function determinePlanDirection(oldPlan: SubscriptionPlan, newPlan: SubscriptionPlan): PlanDirection {
  if (newPlan.monthlyPrice.greaterThan(oldPlan.monthlyPrice)) return "UPGRADED";
  if (newPlan.monthlyPrice.lessThan(oldPlan.monthlyPrice)) return "DOWNGRADED";
  return "UNCHANGED";
}
