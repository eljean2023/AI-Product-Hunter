"use server";

import Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "../../../../../lib/auth/session";
import { prisma } from "../../../../../lib/prisma";
import { ActivityType, SubscriptionPlanCode } from "../../../../../generated/prisma/client";
import { syncPlanToStripe } from "../../../../../lib/stripe/plans";
import { getStripeClient } from "../../../../../lib/stripe/client";
import { SUPPORTED_CURRENCIES } from "../../../../../lib/currency/detectCurrency";

function logStripeError(prefix: string, err: unknown): void {
  if (err instanceof Stripe.errors.StripeError) {
    console.error(`${prefix}: Stripe ${err.statusCode ?? ""} —`, err.message);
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

const STRIPE_CONFIGURED = () => Boolean(process.env.STRIPE_SECRET_KEY);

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

    if (STRIPE_CONFIGURED()) {
      await syncPlanToStripe(plan);
      await prisma.activityLog.create({
        data: { type: ActivityType.STRIPE_SYNC_COMPLETED, message: `Synced plan "${plan.name}" (${plan.code}) with Stripe after an edit.` },
      });
    }
  } catch (err) {
    logStripeError("[subscriptions-plans] Failed to save plan", err);
    return { status: "error", errorMessage: "Saved locally but Stripe sync failed — check server logs and try Sync again." };
  }

  revalidatePath("/dashboard/super-admin/subscriptions/plans");
  return { status: "success" };
}

export async function syncPlanAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();
  const code = String(formData.get("code") ?? "");
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: code as SubscriptionPlanCode } });
  if (!plan) return;

  if (!STRIPE_CONFIGURED()) {
    console.error("[subscriptions-plans] Cannot sync — STRIPE_SECRET_KEY is not configured.");
    return;
  }

  try {
    // Also syncs every SubscriptionPlanPrice row for this plan (see lib/stripe/plans.ts) —
    // one "Sync with Stripe" button covers the base price and all additional currencies.
    await syncPlanToStripe(plan);
    await prisma.activityLog.create({
      data: { type: ActivityType.STRIPE_SYNC_COMPLETED, message: `Manually synced plan "${plan.name}" (${plan.code}) with Stripe.` },
    });
  } catch (err) {
    logStripeError("[subscriptions-plans] Manual Stripe sync failed", err);
  }

  revalidatePath("/dashboard/super-admin/subscriptions/plans");
}

// Additional-currency prices (Additional currencies section below the base plan form). Each
// row is a separate Stripe Price under the plan's existing Products — added/edited here, then
// picked up by the same "Sync with Stripe" button/action above.
export async function upsertPlanCurrencyPriceAction(_prevState: PlanActionState, formData: FormData): Promise<PlanActionState> {
  await requireSuperAdmin();

  const code = String(formData.get("code") ?? "");
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: code as SubscriptionPlanCode } });
  if (!plan) {
    return { status: "error", errorMessage: "Unknown plan." };
  }

  const currency = String(formData.get("currency") ?? "").trim().toUpperCase();
  const monthlyPrice = parseNumber(formData.get("monthlyPrice"));
  const setupFee = parseNumber(formData.get("setupFee")) ?? 0;

  if (!SUPPORTED_CURRENCIES.has(currency)) {
    return {
      status: "error",
      errorMessage: `Unsupported currency "${currency}". Supported: ${[...SUPPORTED_CURRENCIES].join(", ")}.`,
    };
  }
  if (currency === plan.currency.toUpperCase()) {
    return { status: "error", errorMessage: `${currency} is already this plan's base currency.` };
  }
  if (monthlyPrice === null || monthlyPrice < 0) {
    return { status: "error", errorMessage: "Enter a valid monthly price." };
  }
  if (setupFee < 0) {
    return { status: "error", errorMessage: "Setup fee can't be negative." };
  }

  try {
    await prisma.subscriptionPlanPrice.upsert({
      where: { planId_currency: { planId: plan.id, currency } },
      update: { monthlyPrice, setupFee },
      create: { planId: plan.id, currency, monthlyPrice, setupFee },
    });

    if (STRIPE_CONFIGURED()) {
      await syncPlanToStripe(plan);
      await prisma.activityLog.create({
        data: { type: ActivityType.STRIPE_SYNC_COMPLETED, message: `Synced ${currency} price for plan "${plan.name}" (${plan.code}) with Stripe.` },
      });
    }
  } catch (err) {
    logStripeError("[subscriptions-plans] Failed to save currency price", err);
    return { status: "error", errorMessage: "Saved locally but Stripe sync failed — check server logs and try Sync again." };
  }

  revalidatePath("/dashboard/super-admin/subscriptions/plans");
  return { status: "success" };
}

export async function deletePlanCurrencyPriceAction(formData: FormData): Promise<void> {
  await requireSuperAdmin();

  const code = String(formData.get("code") ?? "");
  const currency = String(formData.get("currency") ?? "").trim().toUpperCase();
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: code as SubscriptionPlanCode } });
  if (!plan) return;

  const row = await prisma.subscriptionPlanPrice.findUnique({ where: { planId_currency: { planId: plan.id, currency } } });
  if (!row) return;

  // Archive the Stripe Prices first so nothing can pick them up for a new Checkout Session
  // after the local row disappears, then delete the local row.
  if (STRIPE_CONFIGURED()) {
    try {
      const stripe = getStripeClient();
      if (row.stripePriceId) await stripe.prices.update(row.stripePriceId, { active: false });
      if (row.stripeSetupFeePriceId) await stripe.prices.update(row.stripeSetupFeePriceId, { active: false });
    } catch (err) {
      logStripeError("[subscriptions-plans] Failed to archive currency price in Stripe", err);
    }
  }

  await prisma.subscriptionPlanPrice.delete({ where: { id: row.id } });
  revalidatePath("/dashboard/super-admin/subscriptions/plans");
}
