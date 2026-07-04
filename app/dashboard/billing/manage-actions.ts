"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode, SubscriptionStatus } from "../../../generated/prisma/client";
import { activateSubscription, cancelSubscription, reviseSubscription } from "../../../lib/paypal/subscriptions";

export interface ManageSubscriptionActionState {
  status: "idle" | "success" | "error";
  simulated: boolean;
  errorMessage?: string;
}

export const INITIAL_MANAGE_SUBSCRIPTION_STATE: ManageSubscriptionActionState = { status: "idle", simulated: false };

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
  if (!company?.paypalSubscriptionId) {
    return { status: "error", simulated: false, errorMessage: "No active subscription to cancel." };
  }

  // Try the real PayPal call first; if it throws (sandbox misconfigured, no PayPal plan,
  // etc.) fall back to a local-only mutation so the flow still works end to end.
  let simulated = false;
  try {
    await cancelSubscription(company.paypalSubscriptionId, "Canceled by customer.");
  } catch (err) {
    console.error("[billing] PayPal cancel failed, applying local-only fallback:", err);
    simulated = true;
  }

  // The DB writes below run whether or not the PayPal call itself succeeded — if one of
  // *these* throws it must still return an error state instead of an uncaught exception,
  // since a Server Action throw has no error boundary in this modal and would surface as a
  // full-page crash instead of the toast this form is set up to show.
  try {
    await prisma.company.update({
      where: { id: company.id },
      data: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: new Date() },
    });
    await logActivity(company.id, ActivityType.SUBSCRIPTION_CANCELED, `${session.user.name} canceled the subscription.`);
  } catch (err) {
    console.error("[billing] Failed to persist subscription cancellation:", err);
    return { status: "error", simulated, errorMessage: "Failed to save the cancellation. Please try again." };
  }

  revalidatePath("/dashboard/billing");
  return { status: "success", simulated };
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
  if (!company?.paypalSubscriptionId) {
    return { status: "error", simulated: false, errorMessage: "No subscription to reactivate." };
  }

  let simulated = false;
  try {
    await activateSubscription(company.paypalSubscriptionId, "Reactivated by customer.");
  } catch (err) {
    console.error("[billing] PayPal reactivate failed, applying local-only fallback:", err);
    simulated = true;
  }

  try {
    await prisma.company.update({ where: { id: company.id }, data: { subscriptionStatus: SubscriptionStatus.ACTIVE } });
    await logActivity(company.id, ActivityType.SUBSCRIPTION_ACTIVATED, `${session.user.name} reactivated the subscription.`);
  } catch (err) {
    console.error("[billing] Failed to persist subscription reactivation:", err);
    return { status: "error", simulated, errorMessage: "Failed to save the reactivation. Please try again." };
  }

  revalidatePath("/dashboard/billing");
  return { status: "success", simulated };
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
  if (!company?.paypalSubscriptionId) {
    return { status: "error", simulated: false, errorMessage: "No active subscription to change." };
  }

  const newPlan = await prisma.subscriptionPlan.findUnique({ where: { code: newPlanCode as SubscriptionPlanCode } });

  let simulated = false;
  if (newPlan?.paypalPlanId) {
    try {
      await reviseSubscription(company.paypalSubscriptionId, newPlan.paypalPlanId);
    } catch (err) {
      console.error("[billing] PayPal revise failed, applying local-only fallback:", err);
      simulated = true;
    }
  } else {
    simulated = true;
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
    return { status: "error", simulated, errorMessage: "Failed to save the plan change. Please try again." };
  }

  revalidatePath("/dashboard/billing");
  return { status: "success", simulated };
}
