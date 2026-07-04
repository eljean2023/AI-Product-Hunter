"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "../../../../../lib/auth/session";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode, SubscriptionStatus } from "../../../../../generated/prisma/client";
import { suspendSubscription, activateSubscription, cancelSubscription, reviseSubscription } from "../../../../../lib/paypal/subscriptions";

const REVALIDATE_PATH = "/dashboard/super-admin/subscriptions/customers";

async function logActivity(companyId: string, type: ActivityType, message: string): Promise<void> {
  await prisma.activityLog.create({ data: { companyId, type, message } });
}

export async function suspendCustomerAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const companyId = String(formData.get("companyId") ?? "");
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return;

  if (company.paypalSubscriptionId) {
    try {
      await suspendSubscription(company.paypalSubscriptionId, "Suspended by Super Admin.");
    } catch (err) {
      console.error("[subscriptions-customers] PayPal suspend failed:", err);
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

  if (company.paypalSubscriptionId) {
    try {
      await activateSubscription(company.paypalSubscriptionId, "Reactivated by Super Admin.");
    } catch (err) {
      console.error("[subscriptions-customers] PayPal reactivate failed:", err);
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

  if (company.paypalSubscriptionId) {
    try {
      await cancelSubscription(company.paypalSubscriptionId, "Canceled by Super Admin.");
    } catch (err) {
      console.error("[subscriptions-customers] PayPal cancel failed:", err);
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

  if (company.paypalSubscriptionId) {
    const newPlan = await prisma.subscriptionPlan.findUnique({ where: { code: newPlanCode } });
    if (newPlan?.paypalPlanId) {
      try {
        await reviseSubscription(company.paypalSubscriptionId, newPlan.paypalPlanId);
      } catch (err) {
        console.error("[subscriptions-customers] PayPal revise failed:", err);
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
