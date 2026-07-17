import { prisma } from "../prisma";
import { SubscriptionPlanCode, SubscriptionStatus } from "../../generated/prisma/client";

export interface FeatureFlags {
  productDiscovery: boolean;
  dashboard: boolean;
  notifications: boolean;
  teamMembers: boolean;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  apiEnabled: boolean;
  maxUsers: number | null;
}

const FREE_TIER_FLAGS: FeatureFlags = {
  productDiscovery: false,
  dashboard: false,
  notifications: false,
  teamMembers: false,
  smsEnabled: false,
  whatsappEnabled: false,
  apiEnabled: false,
  maxUsers: 1,
};

// An active TRIAL company gets full feature access, no credit card required — every feature a
// paid plan would unlock, gated only by the 100-product cap enforced separately in
// lib/products/queries.ts. Once trialEndsAt passes (checked below, not just the DB status), it
// falls through to FREE_TIER_FLAGS instead.
const TRIAL_ACTIVE_FLAGS: FeatureFlags = {
  productDiscovery: true,
  dashboard: true,
  notifications: true,
  teamMembers: true,
  smsEnabled: true,
  whatsappEnabled: true,
  apiEnabled: true,
  maxUsers: null,
};

// Premium features are derived entirely from the company's plan + subscription status —
// never hardcoded per-page. A CANCELED/PAST_DUE company keeps access until currentPeriodEnd
// (Part 7's "maintain access until currentPeriodEnd"); after that, or once EXPIRED, it
// collapses to FREE-tier flags.
export async function getCompanyFeatureFlags(companyId: string): Promise<FeatureFlags> {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return FREE_TIER_FLAGS;

  if (company.subscriptionStatus === SubscriptionStatus.TRIAL) {
    const trialActive = !company.trialEndsAt || company.trialEndsAt.getTime() > Date.now();
    return trialActive ? TRIAL_ACTIVE_FLAGS : FREE_TIER_FLAGS;
  }

  const inGracePeriod =
    (company.subscriptionStatus === SubscriptionStatus.CANCELED || company.subscriptionStatus === SubscriptionStatus.PAST_DUE) &&
    !!company.currentPeriodEnd &&
    company.currentPeriodEnd.getTime() > Date.now();

  const hasAccess = company.subscriptionStatus === SubscriptionStatus.ACTIVE || inGracePeriod;

  if (!hasAccess) return FREE_TIER_FLAGS;

  if (company.subscriptionPlanCode === SubscriptionPlanCode.FREE) {
    return { ...FREE_TIER_FLAGS, productDiscovery: true, dashboard: true, notifications: true, teamMembers: true };
  }

  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: company.subscriptionPlanCode } });

  return {
    productDiscovery: true,
    dashboard: true,
    notifications: true,
    teamMembers: true,
    smsEnabled: plan?.smsEnabled ?? false,
    whatsappEnabled: plan?.whatsappEnabled ?? false,
    apiEnabled: plan?.apiEnabled ?? false,
    maxUsers: plan?.maxUsers ?? null,
  };
}
