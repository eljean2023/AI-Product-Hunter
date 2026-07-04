import type { BadgeVariant } from "../../components/ui/badge";
import type { SubscriptionPlanCode, SubscriptionStatus } from "../../generated/prisma/client";

export interface SubscriptionBadge {
  label: string;
  variant: BadgeVariant;
}

const PLAN_LABELS: Record<SubscriptionPlanCode, string> = { FREE: "Free", STARTER: "Starter", PROFESSIONAL: "Professional" };

// Urgent/actionable statuses outrank the plan name (matches the color coding already used in
// super-admin's customers-table.tsx); ACTIVE/TRIAL show the plan name since it's more
// informative than the status word alone there.
export function getSubscriptionBadge(params: {
  subscriptionStatus: SubscriptionStatus;
  subscriptionPlanCode: SubscriptionPlanCode;
}): SubscriptionBadge {
  const planLabel = PLAN_LABELS[params.subscriptionPlanCode] ?? params.subscriptionPlanCode;

  switch (params.subscriptionStatus) {
    case "PAST_DUE":
      return { label: "Past due", variant: "warning" };
    case "CANCELED":
      return { label: "Canceled", variant: "neutral" };
    case "EXPIRED":
      return { label: "Expired", variant: "neutral" };
    case "TRIAL":
      return { label: `${planLabel} (Trial)`, variant: "info" };
    default:
      return { label: planLabel, variant: "success" };
  }
}
