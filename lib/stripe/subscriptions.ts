import Stripe from "stripe";
import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import { getOrCreateStripeCustomer } from "./customers";
import { getStripePrice } from "./getStripePrice";

interface CreateCheckoutSessionParams {
  planCode: string;
  userId: string;
  companyId: string;
  successUrl: string;
  cancelUrl: string;
  // Optional — defaults to "USD" (today's exact behavior for every existing caller that
  // doesn't pass it). Resolved to a Stripe Price ID via getStripePrice below.
  currency?: string;
}

// Thrown by createCheckoutSession's duplicate-subscription safeguard below — a distinct type
// so callers (e.g. the checkout page) can show a specific "you're already subscribed" message
// instead of a generic "checkout failed" error.
export class AlreadySubscribedError extends Error {
  constructor() {
    super("This company already has an active Stripe subscription.");
    this.name = "AlreadySubscribedError";
  }
}

// Statuses in which Stripe still considers a subscription "alive" (billing or about to bill).
// Only a subscription outside this set (fully canceled/expired) is safe to replace.
const LIVE_SUBSCRIPTION_STATUSES = new Set<Stripe.Subscription.Status>([
  "active",
  "trialing",
  "past_due",
  "unpaid",
  "incomplete",
]);

export async function createCheckoutSession(params: CreateCheckoutSessionParams): Promise<{ sessionId: string; url: string }> {
  const resolvedPrice = await getStripePrice(params.planCode, params.currency ?? "USD");

  const [company, user] = await Promise.all([
    prisma.company.findUniqueOrThrow({ where: { id: params.companyId } }),
    prisma.user.findUniqueOrThrow({ where: { id: params.userId } }),
  ]);

  const stripe = getStripeClient();

  // Safeguard: block a second Checkout Session for a company that already has a live Stripe
  // subscription. Without this, a replayed/duplicate checkout request (bookmarked link,
  // double-submit, browser back-forward) can create a second subscription that bills the
  // customer twice, while the Company row only ever tracks one of them. Checked directly
  // against Stripe (not just the local flag) so a stale local id can't produce a false negative.
  if (company.stripeSubscriptionId) {
    let stillLive = false;
    try {
      const existing = await stripe.subscriptions.retrieve(company.stripeSubscriptionId);
      stillLive = LIVE_SUBSCRIPTION_STATUSES.has(existing.status);
    } catch {
      // Stripe no longer recognizes this id (already fully deleted) — safe to proceed.
      stillLive = false;
    }
    if (stillLive) {
      throw new AlreadySubscribedError();
    }
  }

  const stripeCustomerId = await getOrCreateStripeCustomer(company, user);

  // One recurring line item + (optionally) one one-time line item — the one-time item
  // bills only on the Checkout Session's initial invoice, never on renewals, exactly
  // matching PayPal's payment_preferences.setup_fee semantics.
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: resolvedPrice.priceId, quantity: 1 }];
  if (resolvedPrice.setupFeePriceId) {
    lineItems.push({ price: resolvedPrice.setupFeePriceId, quantity: 1 });
  }

  const metadata = { userId: params.userId, companyId: params.companyId, selectedPlan: params.planCode };

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: stripeCustomerId,
    line_items: lineItems,
    metadata,
    // Checkout Session metadata is NOT automatically copied onto the resulting Subscription —
    // it must be propagated explicitly so customer.subscription.* webhooks (which only see
    // the Subscription object, not the Checkout Session) can resolve the company.
    subscription_data: { metadata },
    success_url: `${params.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: params.cancelUrl,
  });

  if (!session.url) {
    throw new Error("Stripe Checkout Session created without a redirect URL.");
  }

  return { sessionId: session.id, url: session.url };
}

export async function retrieveCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session> {
  const stripe = getStripeClient();
  return stripe.checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
}

export async function retrieveSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  const stripe = getStripeClient();
  return stripe.subscriptions.retrieve(subscriptionId);
}

// Stops future billing but keeps access through the already-paid current period — strictly
// more correct than PayPal's immediate cancel(), which the app worked around with a purely
// DB-side grace period. customer.subscription.updated firing with cancel_at_period_end=true
// is what flips the DB to CANCELED (see lib/stripe/webhookHandlers.ts).
export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const stripe = getStripeClient();
  await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: true });
}

// Covers both self-service "undo a pending cancellation" and admin "undo a suspend" — PayPal
// used a single /activate endpoint for both cases, so this clears both flags unconditionally
// (a harmless no-op for whichever wasn't actually set). Cannot resurrect a subscription Stripe
// has already fully deleted (status "canceled") — same real-world limit PayPal's activate had
// on an already-EXPIRED subscription.
// Returns the updated Stripe subscription (rather than void) so callers can confirm it's
// actually "active" before writing local state — see the reactivate safeguards in
// app/dashboard/billing/manage-actions.ts and the Super Admin customers actions.
export async function reactivateSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  const stripe = getStripeClient();
  return stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: false, pause_collection: null });
}

// Closest Stripe analog to PayPal's suspend — stops invoicing without canceling.
export async function suspendSubscription(subscriptionId: string): Promise<void> {
  const stripe = getStripeClient();
  await stripe.subscriptions.update(subscriptionId, { pause_collection: { behavior: "void" } });
}

// PayPal's /revise had no in-app proration logic (it handled proration internally); Stripe's
// default "create_prorations" behavior is the standard SaaS choice and not a regression from
// anything the app modeled before.
//
// Takes a plan code (not a Price ID directly) so it can resolve the new Price in whatever
// currency the subscription already bills in — Stripe subscriptions can't change currency
// mid-life. `subscription.currency` here comes straight from Stripe's own record of the live
// subscription, not from any locally-detected value.
export async function reviseSubscription(subscriptionId: string, newPlanCode: string): Promise<void> {
  const stripe = getStripeClient();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const item = subscription.items.data[0];
  if (!item) {
    throw new Error(`Subscription ${subscriptionId} has no subscription item to revise.`);
  }

  const subscriptionCurrency = subscription.currency.toUpperCase();
  const resolved = await getStripePrice(newPlanCode, subscriptionCurrency);

  // getStripePrice silently falls back to the plan's base currency when the requested one
  // isn't configured for that plan yet — the right behavior for a brand-new Checkout Session,
  // but not here: Stripe rejects putting a different-currency Price on an existing
  // subscription outright, so surface a clear, specific error before ever calling Stripe
  // instead of letting that rejection (or, worse, an unnoticed mismatch) happen deeper down.
  if (resolved.currency !== subscriptionCurrency) {
    throw new Error(
      `Plan ${newPlanCode} has no Stripe price configured in ${subscriptionCurrency} yet — add one from Super Admin > Subscriptions > Plans before switching this subscription to it.`,
    );
  }

  await stripe.subscriptions.update(subscriptionId, {
    items: [{ id: item.id, price: resolved.priceId }],
    proration_behavior: "create_prorations",
  });
}
