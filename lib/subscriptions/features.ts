import { prisma } from "../prisma";
import { SubscriptionPlanCode, SubscriptionStatus } from "../../generated/prisma/client";

export interface FeatureFlags {
  leadManagement: boolean;
  dashboard: boolean;
  notifications: boolean;
  teamMembers: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  apiEnabled: boolean;
  maxUsers: number | null;
}

const FREE_TIER_FLAGS: FeatureFlags = {
  leadManagement: false,
  dashboard: false,
  notifications: false,
  teamMembers: false,
  smsEnabled: false,
  whatsappEnabled: false,
  apiEnabled: false,
  maxUsers: 1,
};

// A TRIAL company is exploring the product with sample/demo data only — dashboard viewing
// stays on, but every feature that would let it act on real leads or data (lead intake,
// notifications, team invites, API keys) is off until it upgrades to a paid plan.
const TRIAL_LIMITED_FLAGS: FeatureFlags = {
  leadManagement: false,
  dashboard: true,
  notifications: false,
  teamMembers: false,
  smsEnabled: false,
  whatsappEnabled: false,
  apiEnabled: false,
  maxUsers: 1,
};

// Premium features are derived entirely from the company's plan + subscription status —
// never hardcoded per-page. A CANCELED/PAST_DUE company keeps access until currentPeriodEnd
// (Part 7's "maintain access until currentPeriodEnd"); after that, or once EXPIRED, it
// collapses to FREE-tier flags.
export async function getCompanyFeatureFlags(companyId: string): Promise<FeatureFlags> {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return FREE_TIER_FLAGS;

  if (company.subscriptionStatus === SubscriptionStatus.TRIAL) return TRIAL_LIMITED_FLAGS;

  const inGracePeriod =
    (company.subscriptionStatus === SubscriptionStatus.CANCELED || company.subscriptionStatus === SubscriptionStatus.PAST_DUE) &&
    !!company.currentPeriodEnd &&
    company.currentPeriodEnd.getTime() > Date.now();

  const hasAccess = company.subscriptionStatus === SubscriptionStatus.ACTIVE || inGracePeriod;

  if (!hasAccess) return FREE_TIER_FLAGS;

  if (company.subscriptionPlanCode === SubscriptionPlanCode.FREE) {
    return { ...FREE_TIER_FLAGS, leadManagement: true, dashboard: true, notifications: true, teamMembers: true };
  }

  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: company.subscriptionPlanCode } });

  return {
    leadManagement: true,
    dashboard: true,
    notifications: true,
    teamMembers: true,
    smsEnabled: plan?.smsEnabled ?? false,
    whatsappEnabled: plan?.whatsappEnabled ?? false,
    apiEnabled: plan?.apiEnabled ?? false,
    maxUsers: plan?.maxUsers ?? null,
  };
}
