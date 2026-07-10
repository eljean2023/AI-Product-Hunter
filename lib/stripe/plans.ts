import { prisma } from "../prisma";
import type { SubscriptionPlan, SubscriptionPlanPrice } from "../../generated/prisma/client";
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

// Same immutable-Price-swap logic as syncRecurringPrice/syncSetupFeePrice above, but for a
// single non-base currency row. Reuses the plan's existing Products (one Product per plan
// tier, many currency Prices under it) — never creates a second Product per currency.
async function syncCurrencyPriceRow(
  priceRow: SubscriptionPlanPrice,
  productId: string,
  setupFeeProductId: string | null,
  isActive: boolean,
): Promise<void> {
  const stripe = getStripeClient();
  const targetAmount = toMinorUnits(priceRow.monthlyPrice);
  const currency = priceRow.currency.toLowerCase();

  let currentPriceId = priceRow.stripePriceId;
  let needsNewPrice = !currentPriceId;

  if (currentPriceId) {
    try {
      const existing = await stripe.prices.retrieve(currentPriceId);
      if (existing.unit_amount !== targetAmount || existing.currency !== currency) {
        needsNewPrice = true;
      }
    } catch {
      needsNewPrice = true;
      currentPriceId = null;
    }
  }

  if (needsNewPrice) {
    const created = await stripe.prices.create({
      product: productId,
      currency,
      unit_amount: targetAmount,
      recurring: { interval: "month" },
    });
    if (currentPriceId) {
      await stripe.prices.update(currentPriceId, { active: false });
    }
    currentPriceId = created.id;
  }

  // Mirrors syncRecurringPrice's own trailing `active: plan.isActive` update — without this,
  // deactivating a plan (isActive=false) only blocked new Checkout Sessions in its base
  // currency, leaving every additional-currency Price still biddable.
  await stripe.prices.update(currentPriceId!, { active: isActive });

  let setupFeePriceId = priceRow.stripeSetupFeePriceId;
  const setupFeeAmount = toMinorUnits(priceRow.setupFee);
  if (setupFeeAmount > 0 && setupFeeProductId) {
    let needsNewSetupFeePrice = !setupFeePriceId;
    if (setupFeePriceId) {
      try {
        const existing = await stripe.prices.retrieve(setupFeePriceId);
        const existingProductId = typeof existing.product === "string" ? existing.product : existing.product.id;
        if (existing.unit_amount !== setupFeeAmount || existing.currency !== currency || existingProductId !== setupFeeProductId) {
          needsNewSetupFeePrice = true;
        }
      } catch {
        needsNewSetupFeePrice = true;
        setupFeePriceId = null;
      }
    }
    if (needsNewSetupFeePrice) {
      const created = await stripe.prices.create({ product: setupFeeProductId, currency, unit_amount: setupFeeAmount });
      if (setupFeePriceId) {
        await stripe.prices.update(setupFeePriceId, { active: false });
      }
      setupFeePriceId = created.id;
    }
  } else if (setupFeePriceId) {
    await stripe.prices.update(setupFeePriceId, { active: false });
    setupFeePriceId = null;
  }

  await prisma.subscriptionPlanPrice.update({
    where: { id: priceRow.id },
    data: { stripePriceId: currentPriceId, stripeSetupFeePriceId: setupFeePriceId, lastSyncedAt: new Date() },
  });
}

// Syncs every additional-currency price configured for this plan (Super Admin > Subscriptions
// > Plans > Additional currencies). Each row is synced independently — a problem with one
// currency (e.g. a bad Stripe id left over from a previous attempt) is logged and skipped
// rather than aborting the whole sync, so it can never block the base-currency sync above.
async function syncPlanCurrencyPrices(plan: SubscriptionPlan, productId: string): Promise<void> {
  const priceRows = await prisma.subscriptionPlanPrice.findMany({ where: { planId: plan.id } });
  if (priceRows.length === 0) return;

  // Re-fetch the plan so a setup-fee product just created by syncSetupFeePrice() above (first
  // time the base plan ever got a setup fee) is picked up instead of minting a duplicate. Kept
  // inside its own try/catch — same isolation guarantee as the per-row loop below — so a
  // problem resolving the setup-fee product (e.g. a transient Stripe error) degrades to
  // "skip setup fees for additional currencies this run" rather than aborting the sync.
  const needsSetupFeeProduct = priceRows.some((row) => toMinorUnits(row.setupFee) > 0);
  let setupFeeProductId: string | null = null;
  if (needsSetupFeeProduct) {
    try {
      const freshPlan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { id: plan.id } });
      setupFeeProductId = await ensureSetupFeeProductForPlan(freshPlan);
    } catch (err) {
      console.error(`[stripe-plans] Failed to resolve setup-fee product for plan ${plan.code}'s additional currencies:`, err);
    }
  }

  // Each row touches a different SubscriptionPlanPrice id and a distinct Stripe Price, so
  // there's no shared state between iterations — safe (and faster, avoiding N sequential
  // Stripe round-trips) to sync every currency concurrently. Each row's own try/catch still
  // isolates its failure from the others.
  await Promise.all(
    priceRows.map(async (row) => {
      try {
        await syncCurrencyPriceRow(row, productId, setupFeeProductId, plan.isActive);
      } catch (err) {
        console.error(`[stripe-plans] Failed to sync ${row.currency} price for plan ${plan.code}:`, err);
      }
    }),
  );
}

export async function syncPlanToStripe(plan: SubscriptionPlan): Promise<{ stripePriceId: string; stripeSetupFeePriceId: string | null }> {
  const productId = await ensureProductForPlan(plan);
  const stripePriceId = await syncRecurringPrice(plan, productId);
  const stripeSetupFeePriceId = await syncSetupFeePrice(plan);

  // Isolated from the base-currency sync above by design (see syncPlanCurrencyPrices' own
  // comment) — an unexpected failure here (e.g. the initial findMany) must never prevent
  // lastSyncedAt from advancing for a base sync that already succeeded.
  try {
    await syncPlanCurrencyPrices(plan, productId);
  } catch (err) {
    console.error(`[stripe-plans] Failed to sync additional-currency prices for plan ${plan.code}:`, err);
  }

  await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: { lastSyncedAt: new Date() },
  });

  return { stripePriceId, stripeSetupFeePriceId };
}
