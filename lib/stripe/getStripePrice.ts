import { prisma } from "../prisma";

export interface ResolvedStripePrice {
  priceId: string;
  setupFeePriceId: string | null;
  // Currency actually resolved — falls back to the plan's base currency (USD in production)
  // whenever `requestedCurrency` has no configured Stripe price for this plan yet.
  currency: string;
}

// Single reusable seam for picking a Stripe Price ID: every caller that needs to charge a
// plan (Checkout Session creation, subscription revise on upgrade/downgrade) goes through
// here instead of reading `SubscriptionPlan.stripePriceId` directly, so adding a new
// currency later never requires touching those call sites.
export async function getStripePrice(planCode: string, requestedCurrency = "USD"): Promise<ResolvedStripePrice> {
  const currency = requestedCurrency.toUpperCase();

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { code: planCode as never },
    include: { prices: true },
  });
  if (!plan) {
    throw new Error(`Unknown plan code ${planCode}.`);
  }

  const isBaseCurrency = currency === plan.currency.toUpperCase();
  const match = isBaseCurrency ? null : plan.prices.find((p) => p.currency.toUpperCase() === currency && p.stripePriceId);
  if (match) {
    return { priceId: match.stripePriceId!, setupFeePriceId: match.stripeSetupFeePriceId, currency: match.currency.toUpperCase() };
  }

  // Either the requested currency IS the plan's base currency, or it isn't configured for
  // this plan yet — either way, fall back to the base price rather than throwing, so an
  // unconfigured currency can never break checkout or a plan revision. Warn (not silent)
  // whenever this is an actual fallback, so a missing SubscriptionPlanPrice row shows up in
  // logs instead of only surfacing later as a "customer charged in the wrong currency" report.
  if (!plan.stripePriceId) {
    throw new Error(`No Stripe price configured for plan code ${planCode}. Sync it from Super Admin > Subscriptions > Plans first.`);
  }
  if (!isBaseCurrency) {
    console.warn(`[getStripePrice] No ${currency} price configured for plan ${planCode} — falling back to ${plan.currency.toUpperCase()}.`);
  }
  return { priceId: plan.stripePriceId, setupFeePriceId: plan.stripeSetupFeePriceId, currency: plan.currency.toUpperCase() };
}
