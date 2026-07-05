import Stripe from "stripe";
import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import { getOrCreateStripeCustomer } from "./customers";

interface CreateCheckoutSessionParams {
  planCode: string;
  userId: string;
  companyId: string;
  successUrl: string;
  cancelUrl: string;
}

export async function createCheckoutSession(params: CreateCheckoutSessionParams): Promise<{ sessionId: string; url: string }> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: params.planCode as never } });
  if (!plan?.stripePriceId) {
    throw new Error(`No Stripe price configured for plan code ${params.planCode}. Sync it from Super Admin > Subscriptions > Plans first.`);
  }

  const [company, user] = await Promise.all([
    prisma.company.findUniqueOrThrow({ where: { id: params.companyId } }),
    prisma.user.findUniqueOrThrow({ where: { id: params.userId } }),
  ]);

  const stripeCustomerId = await getOrCreateStripeCustomer(company, user);
  const stripe = getStripeClient();

  // One recurring line item + (optionally) one one-time line item — the one-time item
  // bills only on the Checkout Session's initial invoice, never on renewals, exactly
  // matching PayPal's payment_preferences.setup_fee semantics.
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: plan.stripePriceId, quantity: 1 }];
  if (plan.stripeSetupFeePriceId) {
    lineItems.push({ price: plan.stripeSetupFeePriceId, quantity: 1 });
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
export async function reactivateSubscription(subscriptionId: string): Promise<void> {
  const stripe = getStripeClient();
  await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: false, pause_collection: null });
}

// Closest Stripe analog to PayPal's suspend — stops invoicing without canceling.
export async function suspendSubscription(subscriptionId: string): Promise<void> {
  const stripe = getStripeClient();
  await stripe.subscriptions.update(subscriptionId, { pause_collection: { behavior: "void" } });
}

// PayPal's /revise had no in-app proration logic (it handled proration internally); Stripe's
// default "create_prorations" behavior is the standard SaaS choice and not a regression from
// anything the app modeled before.
export async function reviseSubscription(subscriptionId: string, newPriceId: string): Promise<void> {
  const stripe = getStripeClient();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const item = subscription.items.data[0];
  if (!item) {
    throw new Error(`Subscription ${subscriptionId} has no subscription item to revise.`);
  }

  await stripe.subscriptions.update(subscriptionId, {
    items: [{ id: item.id, price: newPriceId }],
    proration_behavior: "create_prorations",
  });
}
