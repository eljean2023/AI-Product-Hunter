"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "../../../../../lib/auth/session";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode } from "../../../../../generated/prisma/client";
import { syncPlanToPayPal } from "../../../../../lib/paypal/plans";
import { PayPalApiError } from "../../../../../lib/paypal/client";

function logPayPalError(prefix: string, err: unknown): void {
  if (err instanceof PayPalApiError) {
    console.error(`${prefix}: PayPal ${err.status} —`, JSON.stringify(err.body));
  } else {
    console.error(prefix, err);
  }
}

export interface PlanActionState {
  status: "idle" | "success" | "error";
  errorMessage?: string;
}

function parseNumber(value: FormDataEntryValue | null): number | null {
  if (value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

const PAYPAL_CONFIGURED = () => Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);

export async function updatePlanAction(_prevState: PlanActionState, formData: FormData): Promise<PlanActionState> {
  await requireSuperAdmin();

  const code = String(formData.get("code") ?? "");
  if (!Object.values(SubscriptionPlanCode).includes(code as SubscriptionPlanCode)) {
    return { status: "error", errorMessage: "Unknown plan code." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const monthlyPrice = parseNumber(formData.get("monthlyPrice"));
  const yearlyPrice = parseNumber(formData.get("yearlyPrice"));
  const setupFee = parseNumber(formData.get("setupFee")) ?? 0;
  const currency = String(formData.get("currency") ?? "USD").trim() || "USD";
  const maxUsersRaw = parseNumber(formData.get("maxUsers"));
  const smsEnabled = formData.get("smsEnabled") === "on";
  const whatsappEnabled = formData.get("whatsappEnabled") === "on";
  const apiEnabled = formData.get("apiEnabled") === "on";
  const isActive = formData.get("isActive") === "on";

  if (!name || monthlyPrice === null || monthlyPrice < 0) {
    return { status: "error", errorMessage: "Enter a valid name and monthly price." };
  }
  if (setupFee < 0) {
    return { status: "error", errorMessage: "Setup fee can't be negative." };
  }

  const data = {
    name,
    monthlyPrice,
    yearlyPrice,
    setupFee,
    currency,
    maxUsers: maxUsersRaw !== null ? Math.trunc(maxUsersRaw) : null,
    smsEnabled,
    whatsappEnabled,
    apiEnabled,
    isActive,
  };

  try {
    const plan = await prisma.subscriptionPlan.upsert({
      where: { code: code as SubscriptionPlanCode },
      update: data,
      create: { code: code as SubscriptionPlanCode, ...data },
    });

    if (PAYPAL_CONFIGURED()) {
      await syncPlanToPayPal(plan);
      await prisma.activityLog.create({
        data: { type: ActivityType.PAYPAL_SYNC_COMPLETED, message: `Synced plan "${plan.name}" (${plan.code}) with PayPal after an edit.` },
      });
    }
  } catch (err) {
    logPayPalError("[subscriptions-plans] Failed to save plan", err);
    return { status: "error", errorMessage: "Saved locally but PayPal sync failed — check server logs and try Sync again." };
  }

  revalidatePath("/dashboard/super-admin/subscriptions/plans");
  return { status: "success" };
}

export async function syncPlanAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const code = String(formData.get("code") ?? "");
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: code as SubscriptionPlanCode } });
  if (!plan) return;

  if (!PAYPAL_CONFIGURED()) {
    console.error("[subscriptions-plans] Cannot sync — PAYPAL_CLIENT_ID/PAYPAL_CLIENT_SECRET are not configured.");
    return;
  }

  try {
    await syncPlanToPayPal(plan);
    await prisma.activityLog.create({
      data: { type: ActivityType.PAYPAL_SYNC_COMPLETED, message: `Manually synced plan "${plan.name}" (${plan.code}) with PayPal.` },
    });
  } catch (err) {
    logPayPalError("[subscriptions-plans] Manual PayPal sync failed", err);
  }

  revalidatePath("/dashboard/super-admin/subscriptions/plans");
}
