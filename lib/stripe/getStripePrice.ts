import Stripe from "stripe";
import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import { syncPlanToStripe } from "./plans";
import type { SubscriptionPlan, SubscriptionPlanPrice } from "../../generated/prisma/client";

export interface ResolvedStripePrice {
  priceId: string;
  setupFeePriceId: string | null;
  // Currency actually resolved — falls back to the plan's base currency (USD in production)
  // whenever `requestedCurrency` has no configured Stripe price for this plan yet.
  currency: string;
}

type PlanWithPrices = SubscriptionPlan & { prices: SubscriptionPlanPrice[] };

function isResourceMissing(err: unknown): boolean {
  return err instanceof Stripe.errors.StripeInvalidRequestError && err.code === "resource_missing";
}

// A stored Price id can go stale the same way a Customer id can (see lib/stripe/customers.ts) —
// e.g. Stripe test data was reset/recreated — but unlike Customers, Prices aren't safe to
// casually recreate ad hoc: amount/currency/product must come from the plan's own sync logic.
// So instead of minting a Price here, a stale id triggers the existing syncPlanToStripe() (the
// same repair path Super Admin's "Sync" button already uses), then re-reads the plan/currency
// row it just repaired. Returns the refreshed plan row so callers keep working off current data.
async function ensureUsableBasePrice(stripe: Stripe, plan: PlanWithPrices): Promise<PlanWithPrices> {
  if (plan.stripePriceId) {
    try {
      const price = await stripe.prices.retrieve(plan.stripePriceId);
      if (price.active) return plan;
      console.warn(
        `[stripe-plans] Stripe price ${plan.stripePriceId} for plan ${plan.code} is inactive in the current Stripe account; resyncing plan.`,
      );
    } catch (err) {
      if (!isResourceMissing(err)) throw err;
      console.warn(
        `[stripe-plans] Stripe price ${plan.stripePriceId} for plan ${plan.code} not found in current Stripe account (likely a test/live mode mismatch); resyncing plan.`,
      );
    }
  }

  await syncPlanToStripe(plan);
  return prisma.subscriptionPlan.findUniqueOrThrow({ where: { id: plan.id }, include: { prices: true } });
}

async function ensureUsableCurrencyPrice(
  stripe: Stripe,
  plan: PlanWithPrices,
  row: SubscriptionPlanPrice,
): Promise<PlanWithPrices> {
  try {
    const price = await stripe.prices.retrieve(row.stripePriceId!);
    if (price.active) return plan;
    console.warn(
      `[stripe-plans] Stripe price ${row.stripePriceId} for plan ${plan.code} (${row.currency}) is inactive in the current Stripe account; resyncing plan.`,
    );
  } catch (err) {
    if (!isResourceMissing(err)) throw err;
    console.warn(
      `[stripe-plans] Stripe price ${row.stripePriceId} for plan ${plan.code} (${row.currency}) not found in current Stripe account (likely a test/live mode mismatch); resyncing plan.`,
    );
  }

  await syncPlanToStripe(plan);
  return prisma.subscriptionPlan.findUniqueOrThrow({ where: { id: plan.id }, include: { prices: true } });
}

// Single reusable seam for picking a Stripe Price ID: every caller that needs to charge a
// plan (Checkout Session creation, subscription revise on upgrade/downgrade) goes through
// here instead of reading `SubscriptionPlan.stripePriceId` directly, so adding a new
// currency later never requires touching those call sites.
export async function getStripePrice(planCode: string, requestedCurrency = "USD"): Promise<ResolvedStripePrice> {
  const currency = requestedCurrency.toUpperCase();
  const stripe = getStripeClient();

  let plan = await prisma.subscriptionPlan.findUnique({
    where: { code: planCode as never },
    include: { prices: true },
  });
  if (!plan) {
    throw new Error(`Unknown plan code ${planCode}.`);
  }

  const isBaseCurrency = currency === plan.currency.toUpperCase();
  let match = isBaseCurrency ? null : plan.prices.find((p) => p.currency.toUpperCase() === currency && p.stripePriceId);
  if (match) {
    plan = await ensureUsableCurrencyPrice(stripe, plan, match);
    match = plan.prices.find((p) => p.currency.toUpperCase() === currency && p.stripePriceId) ?? null;
  }
  if (match) {
    return { priceId: match.stripePriceId!, setupFeePriceId: match.stripeSetupFeePriceId, currency: match.currency.toUpperCase() };
  }

  // Either the requested currency IS the plan's base currency, or it isn't configured for
  // this plan yet — either way, fall back to the base price rather than throwing, so an
  // unconfigured currency can never break checkout or a plan revision. Warn (not silent)
  // whenever this is an actual fallback, so a missing SubscriptionPlanPrice row shows up in
  // logs instead of only surfacing later as a "customer charged in the wrong currency" report.
  if (plan.stripePriceId) {
    plan = await ensureUsableBasePrice(stripe, plan);
  }
  if (!plan.stripePriceId) {
    throw new Error(`No Stripe price configured for plan code ${planCode}. Sync it from Super Admin > Subscriptions > Plans first.`);
  }
  if (!isBaseCurrency) {
    console.warn(`[getStripePrice] No ${currency} price configured for plan ${planCode} — falling back to ${plan.currency.toUpperCase()}.`);
  }
  return { priceId: plan.stripePriceId, setupFeePriceId: plan.stripeSetupFeePriceId, currency: plan.currency.toUpperCase() };
}
