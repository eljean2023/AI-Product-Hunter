"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "../../../../../lib/auth/session";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode, SubscriptionStatus } from "../../../../../generated/prisma/client";
import { suspendSubscription, reactivateSubscription, cancelSubscription, reviseSubscription } from "../../../../../lib/stripe/subscriptions";
import { addDays, getDefaultTrialDays } from "../../../../../lib/subscriptions/trial";
import { determinePlanDirection } from "../../../../../lib/subscriptions/planDirection";
import { emitPlatformEvent } from "../../../../../lib/platform-events/emit";
import type { CustomerActionState } from "./actions-state";

const EXTEND_TRIAL_DAYS = 7;

const REVALIDATE_PATH = "/dashboard/super-admin/subscriptions/customers";

async function logActivity(companyId: string | null, type: ActivityType, message: string): Promise<void> {
  await prisma.activityLog.create({ data: { companyId, type, message } });
}

// Safeguard: a company that currently has a live Stripe subscription, or has ever paid, must
// never be silently collapsed back into a trial/free state by the trial-testing actions below
// (endTrialAction / resetTrialAction). Mirrors deleteCustomerAction's hasActiveSubscription
// check, extended to also cover payment history so a customer who already canceled (and had
// stripeSubscriptionId cleared) can't be reset into a fresh trial either.
async function hasBillingHistory(
  companyId: string,
  company: { subscriptionStatus: SubscriptionStatus; stripeSubscriptionId: string | null },
): Promise<boolean> {
  const hasLiveSubscription =
    company.subscriptionStatus === SubscriptionStatus.ACTIVE ||
    company.subscriptionStatus === SubscriptionStatus.PAST_DUE ||
    Boolean(company.stripeSubscriptionId);
  if (hasLiveSubscription) return true;

  const payment = await prisma.subscriptionPayment.findFirst({ where: { companyId } });
  return Boolean(payment);
}

export async function suspendCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return { status: "error", errorMessage: "Company not found." };

  // Safeguard (billing-drift fix): only mark the company PAST_DUE locally after Stripe has
  // actually confirmed the pause. Previously a failed Stripe call was only logged to the
  // server console and the DB was updated anyway — an admin could believe a delinquent
  // account was cut off while Stripe kept billing it normally, with zero visibility.
  if (company.stripeSubscriptionId) {
    try {
      await suspendSubscription(company.stripeSubscriptionId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe suspend failed:", err);
      return {
        status: "error",
        errorMessage: "Couldn't reach Stripe to suspend this subscription. Nothing was changed — please try again.",
      };
    }
  }

  await prisma.company.update({ where: { id: companyId }, data: { subscriptionStatus: SubscriptionStatus.PAST_DUE } });
  await logActivity(companyId, ActivityType.PAYMENT_FAILED, "Subscription suspended by Super Admin.");
  await emitPlatformEvent({ type: "COMPANY_SUSPENDED", companyId, metadata: { companyName: company.name } });
  revalidatePath(REVALIDATE_PATH);
  return { status: "success" };
}

export async function reactivateCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return { status: "error", errorMessage: "Company not found." };

  // Safeguard (billing-drift fix): confirm Stripe actually reports the subscription as active
  // before granting local access back — see the matching self-service safeguard in
  // app/dashboard/billing/manage-actions.ts for the full rationale.
  if (company.stripeSubscriptionId) {
    let subscription;
    try {
      subscription = await reactivateSubscription(company.stripeSubscriptionId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe reactivate failed:", err);
      return {
        status: "error",
        errorMessage: "Couldn't reach Stripe to reactivate this subscription. Nothing was changed — please try again.",
      };
    }
    if (subscription.status !== "active" && subscription.status !== "trialing") {
      return {
        status: "error",
        errorMessage: `Stripe reports this subscription as "${subscription.status}" and it can't be reactivated.`,
      };
    }
  }

  await prisma.company.update({ where: { id: companyId }, data: { subscriptionStatus: SubscriptionStatus.ACTIVE } });
  await logActivity(companyId, ActivityType.SUBSCRIPTION_ACTIVATED, "Subscription reactivated by Super Admin.");
  await emitPlatformEvent({ type: "COMPANY_REACTIVATED", companyId, metadata: { companyName: company.name } });
  revalidatePath(REVALIDATE_PATH);
  return { status: "success" };
}

export async function cancelCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return { status: "error", errorMessage: "Company not found." };

  // Safeguard (billing-drift fix): only mark CANCELED locally after Stripe confirms the
  // cancellation — matches the self-service safeguard in manage-actions.ts.
  if (company.stripeSubscriptionId) {
    try {
      await cancelSubscription(company.stripeSubscriptionId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe cancel failed:", err);
      return {
        status: "error",
        errorMessage: "Couldn't reach Stripe to cancel this subscription. Nothing was changed — please try again.",
      };
    }
  }

  await prisma.company.update({
    where: { id: companyId },
    data: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: new Date() },
  });
  await logActivity(companyId, ActivityType.SUBSCRIPTION_CANCELED, "Subscription canceled by Super Admin.");
  await emitPlatformEvent({ type: "SUBSCRIPTION_CANCELED", companyId, metadata: { companyName: company.name } });
  revalidatePath(REVALIDATE_PATH);
  return { status: "success" };
}

async function changePlan(companyId: string, newPlanCode: SubscriptionPlanCode): Promise<CustomerActionState> {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return { status: "error", errorMessage: "Company not found." };

  const [oldPlan, newPlan] = await Promise.all([
    prisma.subscriptionPlan.findUnique({ where: { code: company.subscriptionPlanCode } }),
    prisma.subscriptionPlan.findUnique({ where: { code: newPlanCode } }),
  ]);

  // Safeguard (billing-drift fix): refuse the change if the plan has no Stripe price, or if
  // the Stripe revision call fails — matches the self-service safeguard in manage-actions.ts.
  // Previously either case still wrote the new plan code locally while Stripe kept billing the
  // old price, an unrecoverable undercharge.
  if (company.stripeSubscriptionId) {
    if (!newPlan?.stripePriceId) {
      return {
        status: "error",
        errorMessage: "This plan hasn't been synced to Stripe yet — sync it from Plans before assigning it to a paying customer.",
      };
    }
    try {
      await reviseSubscription(company.stripeSubscriptionId, newPlan.stripePriceId);
    } catch (err) {
      console.error("[subscriptions-customers] Stripe revise failed:", err);
      return {
        status: "error",
        errorMessage: "Couldn't reach Stripe to change this subscription's plan. Nothing was changed — please try again.",
      };
    }
  }

  await prisma.company.update({ where: { id: companyId }, data: { subscriptionPlanCode: newPlanCode } });
  await logActivity(companyId, ActivityType.SUBSCRIPTION_PROVISIONED, `Plan changed to ${newPlanCode} by Super Admin.`);

  if (oldPlan && newPlan) {
    const direction = determinePlanDirection(oldPlan, newPlan);
    if (direction !== "UNCHANGED") {
      await emitPlatformEvent({
        type: direction === "UPGRADED" ? "SUBSCRIPTION_UPGRADED" : "SUBSCRIPTION_DOWNGRADED",
        companyId,
        metadata: {
          companyName: company.name,
          oldPlanName: oldPlan.name,
          newPlanName: newPlan.name,
          mrrDelta: newPlan.monthlyPrice.minus(oldPlan.monthlyPrice).toString(),
        },
      });
    }
  }

  revalidatePath(REVALIDATE_PATH);
  return { status: "success" };
}

export async function upgradeCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const newPlanCode = String(formData.get("newPlanCode") ?? "");
  if (!Object.values(SubscriptionPlanCode).includes(newPlanCode as SubscriptionPlanCode)) {
    return { status: "error", errorMessage: "Invalid plan." };
  }
  return changePlan(companyId, newPlanCode as SubscriptionPlanCode);
}

export const downgradeCustomerAction = upgradeCustomerAction;

// Ends a company's trial right now, for testing or manual enforcement — collapses it straight
// to the same locked FREE/EXPIRED state ensureTrialExpired() would eventually apply on its own.
export async function endTrialAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return { status: "error", errorMessage: "Company not found." };

  // Safeguard: never let a trial-testing action strip a paying customer's access. Without
  // this, a misclick on a row that has since converted to a live Stripe subscription would
  // force it to FREE/EXPIRED locally while Stripe kept billing the customer in full.
  if (await hasBillingHistory(companyId, company)) {
    return {
      status: "error",
      errorMessage: "This company has an active subscription or billing history — trial actions are disabled.",
    };
  }

  await prisma.company.update({
    where: { id: companyId },
    data: { subscriptionStatus: SubscriptionStatus.EXPIRED, subscriptionPlanCode: SubscriptionPlanCode.FREE, trialEndsAt: new Date() },
  });
  await logActivity(companyId, ActivityType.TRIAL_ENDED, "Trial ended immediately by Super Admin.");
  revalidatePath(REVALIDATE_PATH);
  return { status: "success" };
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
  await emitPlatformEvent({ type: "TRIAL_STARTED", companyId, metadata: { companyName: company.name } });
  revalidatePath(REVALIDATE_PATH);
}

// Restarts a fresh trial from today using the current global default length — for testing
// without waiting out a real trial period.
export async function resetTrialAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return { status: "error", errorMessage: "Company not found." };

  // Safeguard: same as endTrialAction above — a paying customer must never be reset back
  // into a trial state while Stripe still holds a live (or ever-billed) subscription for them.
  if (await hasBillingHistory(companyId, company)) {
    return {
      status: "error",
      errorMessage: "This company has an active subscription or billing history — trial actions are disabled.",
    };
  }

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
  await emitPlatformEvent({ type: "TRIAL_STARTED", companyId, metadata: { companyName: company.name } });
  revalidatePath(REVALIDATE_PATH);
  return { status: "success" };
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
