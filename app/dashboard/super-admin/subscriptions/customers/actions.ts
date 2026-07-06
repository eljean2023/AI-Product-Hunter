"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "../../../../../lib/auth/session";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode, SubscriptionStatus } from "../../../../../generated/prisma/client";
import { suspendSubscription, reactivateSubscription, cancelSubscription, reviseSubscription } from "../../../../../lib/stripe/subscriptions";
import { addDays, getDefaultTrialDays } from "../../../../../lib/subscriptions/trial";

const EXTEND_TRIAL_DAYS = 7;

const REVALIDATE_PATH = "/dashboard/super-admin/subscriptions/customers";

async function logActivity(companyId: string | null, type: ActivityType, message: string): Promise<void> {
  await prisma.activityLog.create({ data: { companyId, type, message } });
}

export async function suspendCustomerAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  if (company.stripeSubscriptionId) {
    try {
      await suspendSubscription(company.stripeSubscriptionId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe suspend failed:", err);
    }
  }

  await prisma.company.update({ where: { id: companyId }, data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } });
  await logActivity(companyId, ActivityType.PAYMENT_FAILED, "Subscription suspended by Super Admin.");
  revalidatePath(REVALIDATE_PATH);
}

export async function reactivateCustomerAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  if (company.stripeSubscriptionId) {
    try {
      await reactivateSubscription(company.stripeSubscriptionId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe reactivate failed:", err);
    }
  }

  await prisma.company.update({ where: { id: companyId }, data: { subscriptionStatus: SubscriptionStatus.ACTIVE } });
  await logActivity(companyId, ActivityType.SUBSCRIPTION_ACTIVATED, "Subscription reactivated by Super Admin.");
  revalidatePath(REVALIDATE_PATH);
}

export async function cancelCustomerAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  if (company.stripeSubscriptionId) {
    try {
      await cancelSubscription(company.stripeSubscriptionId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe cancel failed:", err);
    }
  }

  await prisma.company.update({
    where: { id: companyId },
    data: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: new Date() },
  });
  await logActivity(companyId, ActivityType.SUBSCRIPTION_CANCELED, "Subscription canceled by Super Admin.");
  revalidatePath(REVALIDATE_PATH);
}

async function changePlan(companyId: string, newPlanCode: SubscriptionPlanCode): Promise<void> {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  if (company.stripeSubscriptionId) {
    const newPlan = await prisma.subscriptionPlan.findUnique({ where: { code: newPlanCode } });
    if (newPlan?.stripePriceId) {
      try {
        await reviseSubscription(company.stripeSubscriptionId, newPlan.stripePriceId);
      } catch (err) {
        console.error("[subscriptions-customers] Stripe revise failed:", err);
      }
    }
  }

  await prisma.company.update({ where: { id: companyId }, data: { subscriptionPlanCode: newPlanCode } });
  await logActivity(companyId, ActivityType.SUBSCRIPTION_PROVISIONED, `Plan changed to ${newPlanCode} by Super Admin.`);
  revalidatePath(REVALIDATE_PATH);
}

export async function upgradeCustomerAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const newPlanCode = String(formData.get("newPlanCode") ?? "");
  if (!Object.values(SubscriptionPlanCode).includes(newPlanCode as SubscriptionPlanCode)) return;
  await changePlan(companyId, newPlanCode as SubscriptionPlanCode);
}

export const downgradeCustomerAction = upgradeCustomerAction;

// Ends a company's trial right now, for testing or manual enforcement — collapses it straight
// to the same locked FREE/EXPIRED state ensureTrialExpired() would eventually apply on its own.
export async function endTrialAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  await prisma.company.update({
    where: { id: companyId },
    data: { subscriptionStatus: SubscriptionStatus.EXPIRED, subscriptionPlanCode: SubscriptionPlanCode.FREE, trialEndsAt: new Date() },
  });
  await logActivity(companyId, ActivityType.TRIAL_ENDED, "Trial ended immediately by Super Admin.");
  revalidatePath(REVALIDATE_PATH);
}

// Adds EXTEND_TRIAL_DAYS on top of whichever is later — the current trialEndsAt or now — so
// extending an already-expired trial revives it instead of stacking days onto a past date.
// Also flips status back to TRIAL, reviving an EXPIRED company for further testing.
export async function extendTrialAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  const now = new Date();
  const base = company.trialEndsAt && company.trialEndsAt.getTime() > now.getTime() ? company.trialEndsAt : now;
  const trialEndsAt = addDays(base, EXTEND_TRIAL_DAYS);

  await prisma.company.update({
    where: { id: companyId },
    data: { subscriptionStatus: SubscriptionStatus.TRIAL, trialEndsAt },
  });
  await logActivity(companyId, ActivityType.TRIAL_EXTENDED, `Trial extended by ${EXTEND_TRIAL_DAYS} days by Super Admin.`);
  revalidatePath(REVALIDATE_PATH);
}

// Restarts a fresh trial from today using the current global default length — for testing
// without waiting out a real trial period.
export async function resetTrialAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  const trialEndsAt = addDays(new Date(), await getDefaultTrialDays());

  await prisma.company.update({
    where: { id: companyId },
    data: {
      subscriptionStatus: SubscriptionStatus.TRIAL,
      subscriptionPlanCode: SubscriptionPlanCode.FREE,
      trialEndsAt,
      canceledAt: null,
    },
  });
  await logActivity(companyId, ActivityType.TRIAL_RESET, "Trial reset by Super Admin.");
  revalidatePath(REVALIDATE_PATH);
}

// Deletes a company and its dependent data (Users, Leads, ActivityLogs, etc. all cascade at the
// DB level per prisma/schema.prisma). Guarded so an active/paying customer can never be deleted
// by mistake — the same check backs the disabled state of the Delete button in the UI.
export async function deleteCustomerAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  const hasActiveSubscription =
    company.subscriptionStatus === SubscriptionStatus.ACTIVE ||
    company.subscriptionStatus === SubscriptionStatus.PAST_DUE ||
    Boolean(company.stripeSubscriptionId);
  if (hasActiveSubscription) return;

  await prisma.company.delete({ where: { id: companyId } });
  // companyId omitted (null) so this audit entry survives the cascade delete above.
  await logActivity(null, ActivityType.SUBSCRIPTION_CANCELED, `Company "${company.name}" (${company.id}) deleted by Super Admin.`);
  revalidatePath(REVALIDATE_PATH);
}

// Global default trial length for new signups (lib/subscriptions/trial.ts getDefaultTrialDays).
// Only affects companies that sign up after this change — existing trials keep their own
// trialEndsAt (use Extend/Reset above to change those).
export async function updateDefaultTrialDaysAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const days = Number.parseInt(String(formData.get("defaultTrialDays") ?? ""), 10);
  if (!Number.isFinite(days) || days < 1 || days > 365) return;

  await prisma.platformSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", defaultTrialDays: days },
    update: { defaultTrialDays: days },
  });
  await logActivity(null, ActivityType.TRIAL_LENGTH_CHANGED, `Default trial length changed to ${days} days by Super Admin.`);
  revalidatePath(REVALIDATE_PATH);
}
