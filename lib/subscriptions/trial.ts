import { prisma } from "../prisma";
import { SubscriptionStatus } from "../../generated/prisma/client";

const DAY_MS = 24 * 60 * 60 * 1000;

// Global default, editable by Super Admin (Subscription Management > Customers). Stored as a
// single row rather than an env var so it can be changed at runtime without a redeploy. Only
// affects new signups going forward — existing companies keep whatever trialEndsAt they already
// have (use the per-company Extend/Reset actions to change those).
export async function getDefaultTrialDays(): Promise<number> {
  const settings = await prisma.platformSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton" },
    update: {},
  });
  return settings.defaultTrialDays;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

interface TrialFields {
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: Date | null;
}

// A company is "trialing" as long as its status is still TRIAL and either it has no dated
// expiry (legacy/never-set row) or that date hasn't passed yet.
export function isTrialActive(company: TrialFields): boolean {
  if (company.subscriptionStatus !== SubscriptionStatus.TRIAL) return false;
  return !company.trialEndsAt || company.trialEndsAt.getTime() > Date.now();
}

// null unless the trial is still active; otherwise the whole-day count remaining, matching the
// daysRemaining math already used for currentPeriodEnd in app/dashboard/billing/page.tsx.
export function getTrialDaysRemaining(company: TrialFields): number | null {
  if (!isTrialActive(company) || !company.trialEndsAt) return null;
  return Math.max(0, Math.ceil((company.trialEndsAt.getTime() - Date.now()) / DAY_MS));
}
