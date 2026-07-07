"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode, SubscriptionStatus } from "../../../generated/prisma/client";
import { reactivateSubscription, cancelSubscription, reviseSubscription } from "../../../lib/stripe/subscriptions";
import { determinePlanDirection } from "../../../lib/subscriptions/planDirection";
import { emitPlatformEvent } from "../../../lib/platform-events/emit";
import type { ManageSubscriptionActionState } from "./manage-actions-state";

async function logActivity(companyId: string, type: ActivityType, message: string): Promise<void> {
  await prisma.activityLog.create({ data: { companyId, type, message } });
}

// A non-owner team member (role USER) shouldn't be able to cancel the whole company's paid
// subscription — Billing itself only requires requireSession(), so this is the extra check.
async function requireBillingOwner() {
  const session = await requireSession();
  if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return null;
  }
  return session;
}

export async function cancelMySubscriptionAction(
  _prevState: ManageSubscriptionActionState,
  _formData: FormData,
): Promise<ManageSubscriptionActionState> {
  const session = await requireBillingOwner();
  if (!session) {
    return { status: "error", simulated: false, errorMessage: "Only an admin can manage this subscription." };
  }

  const company = await prisma.company.findUnique({ where: { id: session.user.companyId } });
  if (!company?.stripeSubscriptionId) {
    return { status: "error", simulated: false, errorMessage: "No active subscription to cancel." };
  }

  // Safeguard (billing-drift fix): the local cancellation state must never be written unless
  // Stripe has actually confirmed the subscription is scheduled to cancel. Previously a failed
  // Stripe call still wrote CANCELED locally — the customer believed billing had stopped while
  // Stripe kept charging their card every period. On failure, stop here and change nothing.
  try {
    await cancelSubscription(company.stripeSubscriptionId);
  } catch (err) {
    console.error("[billing] Stripe cancel failed:", err);
    return {
      status: "error",
      simulated: false,
      errorMessage: "Couldn't reach Stripe to cancel this subscription. Nothing was changed — please try again.",
    };
  }

  try {
    await prisma.company.update({
      where: { id: company.id },
      data: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: new Date() },
    });
    await logActivity(company.id, ActivityType.SUBSCRIPTION_CANCELED, `${session.user.name} canceled the subscription.`);
  } catch (err) {
    console.error("[billing] Failed to persist subscription cancellation:", err);
    return { status: "error", simulated: false, errorMessage: "Failed to save the cancellation. Please try again." };
  }

  await emitPlatformEvent({ type: "SUBSCRIPTION_CANCELED", companyId: company.id, metadata: { companyName: company.name } });
  revalidatePath("/dashboard/billing");
  return { status: "success", simulated: false };
}

export async function reactivateMySubscriptionAction(
  _prevState: ManageSubscriptionActionState,
  _formData: FormData,
): Promise<ManageSubscriptionActionState> {
  const session = await requireBillingOwner();
  if (!session) {
    return { status: "error", simulated: false, errorMessage: "Only an admin can manage this subscription." };
  }

  const company = await prisma.company.findUnique({ where: { id: session.user.companyId } });
  if (!company?.stripeSubscriptionId) {
    return { status: "error", simulated: false, errorMessage: "No subscription to reactivate." };
  }

  // Safeguard (billing-drift fix): confirm Stripe actually reports the subscription as active
  // (not just that the call didn't throw) before granting local access back. Previously a
  // subscription Stripe had already fully deleted would fail this call, but the DB was still
  // flipped to ACTIVE anyway — granting permanent free access with no billing behind it.
  let subscription;
  try {
    subscription = await reactivateSubscription(company.stripeSubscriptionId);
  } catch (err) {
    console.error("[billing] Stripe reactivate failed:", err);
    return {
      status: "error",
      simulated: false,
      errorMessage: "Couldn't reach Stripe to reactivate this subscription. Nothing was changed — please try again.",
    };
  }

  if (subscription.status !== "active" && subscription.status !== "trialing") {
    return {
      status: "error",
      simulated: false,
      errorMessage: `Stripe reports this subscription as "${subscription.status}" and it can't be reactivated. Please start a new subscription instead.`,
    };
  }

  try {
    await prisma.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.ACTIVE } });
    await logActivity(company.id, ActivityType.SUBSCRIPTION_ACTIVATED, `${session.user.name} reactivated the subscription.`);
  } catch (err) {
    console.error("[billing] Failed to persist subscription reactivation:", err);
    return { status: "error", simulated: false, errorMessage: "Failed to save the reactivation. Please try again." };
  }

  await emitPlatformEvent({ type: "COMPANY_REACTIVATED", companyId: company.id, metadata: { companyName: company.name } });
  revalidatePath("/dashboard/billing");
  return { status: "success", simulated: false };
}

export async function changeMyPlanAction(
  _prevState: ManageSubscriptionActionState,
  formData: FormData,
): Promise<ManageSubscriptionActionState> {
  const session = await requireBillingOwner();
  if (!session) {
    return { status: "error", simulated: false, errorMessage: "Only an admin can manage this subscription." };
  }

  const newPlanCode = String(formData.get("newPlanCode") ?? "");
  if (!Object.values(SubscriptionPlanCode).includes(newPlanCode as SubscriptionPlanCode)) {
    return { status: "error", simulated: false, errorMessage: "Invalid plan." };
  }

  const company = await prisma.company.findUnique({ where: { id: session.user.companyId } });
  if (!company?.stripeSubscriptionId) {
    return { status: "error", simulated: false, errorMessage: "No active subscription to change." };
  }

  const [oldPlan, newPlan] = await Promise.all([
    prisma.subscriptionPlan.findUnique({ where: { code: company.subscriptionPlanCode } }),
    prisma.subscriptionPlan.findUnique({ where: { code: newPlanCode as SubscriptionPlanCode } }),
  ]);

  // Safeguard (billing-drift fix): refuse the change outright if this plan has no Stripe price
  // (never synced from Super Admin > Plans) or if the Stripe revision call fails. Previously
  // either case still wrote the new plan code locally — the customer got the new plan's limits
  // immediately while Stripe kept billing the old, lower price forever.
  if (!newPlan?.stripePriceId) {
    return {
      status: "error",
      simulated: false,
      errorMessage: "This plan isn't available for self-service changes yet. Please contact support.",
    };
  }

  try {
    await reviseSubscription(company.stripeSubscriptionId, newPlan.stripePriceId);
  } catch (err) {
    console.error("[billing] Stripe revise failed:", err);
    return {
      status: "error",
      simulated: false,
      errorMessage: "Couldn't reach Stripe to change your plan. Nothing was changed — please try again.",
    };
  }

  try {
    await prisma.company.update({
      where: { id: company.id },
      data: { subscriptionPlanCode: newPlanCode as SubscriptionPlanCode },
    });
    await logActivity(
      company.id,
      ActivityType.SUBSCRIPTION_PROVISIONED,
      `${session.user.name} changed the plan to ${newPlanCode}.`,
    );
  } catch (err) {
    console.error("[billing] Failed to persist plan change:", err);
    return { status: "error", simulated: false, errorMessage: "Failed to save the plan change. Please try again." };
  }

  if (oldPlan && newPlan) {
    const direction = determinePlanDirection(oldPlan, newPlan);
    if (direction !== "UNCHANGED") {
      await emitPlatformEvent({
        type: direction === "UPGRADED" ? "SUBSCRIPTION_UPGRADED" : "SUBSCRIPTION_DOWNGRADED",
        companyId: company.id,
        metadata: {
          companyName: company.name,
          oldPlanName: oldPlan.name,
          newPlanName: newPlan.name,
          mrrDelta: newPlan.monthlyPrice.minus(oldPlan.monthlyPrice).toString(),
        },
      });
    }
  }

  revalidatePath("/dashboard/billing");
  return { status: "success", simulated: false };
}
