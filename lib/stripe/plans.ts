import { prisma } from "../prisma";
import type { SubscriptionPlan } from "../../generated/prisma/client";
import { getStripeClient } from "./client";
import { ensureProductForPlan, ensureSetupFeeProductForPlan } from "./products";

function toMinorUnits(value: SubscriptionPlan["monthlyPrice"]): number {
  return Math.round(Number(value) * 100);
}

// Stripe Prices are immutable — editing an amount means minting a new Price and archiving
// (active:false) the old one, never editing in place. This only mints a new Price when the
// amount/currency actually changed, so unrelated saves (e.g. toggling smsEnabled) don't
// orphan Price objects. Archived prices remain valid for subscriptions already using them —
// only new Checkout Sessions/subscriptions are blocked from picking up an inactive Price,
// same "isActive gates new signups, not existing subscribers" behavior PayPal had.
async function syncRecurringPrice(plan: SubscriptionPlan, productId: string): Promise<string> {
  const stripe = getStripeClient();
  const targetAmount = toMinorUnits(plan.monthlyPrice);

  let currentPriceId = plan.stripePriceId;
  let needsNewPrice = !currentPriceId;

  if (currentPriceId) {
    try {
      const existing = await stripe.prices.retrieve(currentPriceId);
      if (existing.unit_amount !== targetAmount || existing.currency !== plan.currency.toLowerCase()) {
        needsNewPrice = true;
      }
    } catch {
      // Stripe doesn't recognize this id (e.g. a stale id left over from a prior payment
      // provider's migration) — treat it the same as never having synced.
      needsNewPrice = true;
      currentPriceId = null;
    }
  }

  if (needsNewPrice) {
    const created = await stripe.prices.create({
      product: productId,
      currency: plan.currency,
      unit_amount: targetAmount,
      recurring: { interval: "month" },
    });

    if (currentPriceId) {
      await stripe.prices.update(currentPriceId, { active: false });
    }

    currentPriceId = created.id;
    await prisma.subscriptionPlan.update({
      where: { id: plan.id },
      data: { stripePriceId: currentPriceId },
    });
  }

  await stripe.prices.update(currentPriceId!, { active: plan.isActive });
  return currentPriceId!;
}

// One-time price for the setup fee, charged only on the initial Checkout Session invoice
// (never on renewals) — the Stripe analog of PayPal's payment_preferences.setup_fee. Lives on
// its own Product (see ensureSetupFeeProductForPlan) so Checkout shows "Starter Setup Fee"
// instead of a second, indistinguishable "Starter" line.
async function syncSetupFeePrice(plan: SubscriptionPlan): Promise<string | null> {
  const stripe = getStripeClient();
  const targetAmount = toMinorUnits(plan.setupFee);

  if (targetAmount <= 0) {
    if (plan.stripeSetupFeePriceId) {
      await stripe.prices.update(plan.stripeSetupFeePriceId, { active: false });
      await prisma.subscriptionPlan.update({
        where: { id: plan.id },
        data: { stripeSetupFeePriceId: null },
      });
    }
    return null;
  }

  const setupFeeProductId = await ensureSetupFeeProductForPlan(plan);

  let currentPriceId = plan.stripeSetupFeePriceId;
  let needsNewPrice = !currentPriceId;

  if (currentPriceId) {
    try {
      const existing = await stripe.prices.retrieve(currentPriceId);
      const existingProductId = typeof existing.product === "string" ? existing.product : existing.product.id;
      if (
        existing.unit_amount !== targetAmount ||
        existing.currency !== plan.currency.toLowerCase() ||
        existingProductId !== setupFeeProductId
      ) {
        // Also catches plans synced before the setup fee got its own Product — the
        // mismatch forces a fresh Price on the correct Product instead of reusing the
        // old one that shared its Product (and thus its Checkout display name) with
        // the subscription Price.
        needsNewPrice = true;
      }
    } catch {
      needsNewPrice = true;
      currentPriceId = null;
    }
  }

  if (needsNewPrice) {
    const created = await stripe.prices.create({
      product: setupFeeProductId,
      currency: plan.currency,
      unit_amount: targetAmount,
    });

    if (currentPriceId) {
      await stripe.prices.update(currentPriceId, { active: false });
    }

    currentPriceId = created.id;
    await prisma.subscriptionPlan.update({
      where: { id: plan.id },
      data: { stripeSetupFeePriceId: currentPriceId },
    });
  }

  return currentPriceId;
}

export async function syncPlanToStripe(plan: SubscriptionPlan): Promise<{ stripePriceId: string; stripeSetupFeePriceId: string | null }> {
  const productId = await ensureProductForPlan(plan);
  const stripePriceId = await syncRecurringPrice(plan, productId);
  const stripeSetupFeePriceId = await syncSetupFeePrice(plan);

  await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: { lastSyncedAt: new Date() },
  });

  return { stripePriceId, stripeSetupFeePriceId };
}
