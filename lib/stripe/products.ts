import Stripe from "stripe";
import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import type { SubscriptionPlan } from "../../generated/prisma/client";

function isResourceMissing(err: unknown): boolean {
  return err instanceof Stripe.errors.StripeInvalidRequestError && err.code === "resource_missing";
}

// Unlike PayPal (one shared Product reused via PAYPAL_PRODUCT_ID for every plan tier),
// Stripe Products are cheap and purely organizational — one per plan tier is the idiomatic
// pattern and needs no shared-product env var.
export async function ensureProductForPlan(plan: SubscriptionPlan): Promise<string> {
  const stripe = getStripeClient();
  const name = `${plan.name} Subscription`;

  if (plan.stripeProductId) {
    try {
      await stripe.products.update(plan.stripeProductId, { name });
      return plan.stripeProductId;
    } catch (err) {
      // Same class of failure as a stale Customer/Price id (see lib/stripe/customers.ts) — the
      // stored Product id doesn't resolve in the current Stripe account (test/live mismatch,
      // or the object was deleted/recreated there). Fall through and mint a replacement instead
      // of throwing, so a plan sync self-heals rather than permanently wedging on this plan.
      if (!isResourceMissing(err)) throw err;
      console.warn(
        `[stripe-plans] Stripe product ${plan.stripeProductId} for plan ${plan.code} not found in current Stripe account; creating a replacement.`,
      );
    }
  }

  const product = await stripe.products.create({
    name,
    description: `${plan.name} plan — billed monthly`,
  });

  // Persist right away so a failure in a later step (e.g. price creation) can't cause the
  // next sync attempt to create a duplicate orphaned Stripe product.
  await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: { stripeProductId: product.id },
  });

  return product.id;
}

// A distinct Product from the recurring subscription one above — Checkout Session line items
// display the underlying Price's Product name, so sharing one Product between the recurring
// price and the setup-fee price made both lines read as "Starter" with no way to tell them
// apart. Giving the setup fee its own Product ("Starter Setup Fee") fixes that at the source.
export async function ensureSetupFeeProductForPlan(plan: SubscriptionPlan): Promise<string> {
  const stripe = getStripeClient();
  const name = `${plan.name} Setup Fee`;

  if (plan.stripeSetupFeeProductId) {
    try {
      await stripe.products.update(plan.stripeSetupFeeProductId, { name });
      return plan.stripeSetupFeeProductId;
    } catch (err) {
      if (!isResourceMissing(err)) throw err;
      console.warn(
        `[stripe-plans] Stripe setup-fee product ${plan.stripeSetupFeeProductId} for plan ${plan.code} not found in current Stripe account; creating a replacement.`,
      );
    }
  }

  const product = await stripe.products.create({
    name,
    description: `${plan.name} plan — one-time setup fee`,
  });

  await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: { stripeSetupFeeProductId: product.id },
  });

  return product.id;
}
