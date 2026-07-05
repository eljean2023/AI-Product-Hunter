import { prisma } from "../prisma";
import { getStripeClient } from "./client";
import type { SubscriptionPlan } from "../../generated/prisma/client";

// Unlike PayPal (one shared Product reused via PAYPAL_PRODUCT_ID for every plan tier),
// Stripe Products are cheap and purely organizational — one per plan tier is the idiomatic
// pattern and needs no shared-product env var.
export async function ensureProductForPlan(plan: SubscriptionPlan): Promise<string> {
  const stripe = getStripeClient();

  if (plan.stripeProductId) {
    await stripe.products.update(plan.stripeProductId, { name: plan.name });
    return plan.stripeProductId;
  }

  const product = await stripe.products.create({
    name: plan.name,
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
