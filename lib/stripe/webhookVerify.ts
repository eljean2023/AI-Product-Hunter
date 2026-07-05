import Stripe from "stripe";
import { getStripeClient } from "./client";

// Fails closed: without STRIPE_WEBHOOK_SECRET configured, every event is rejected rather
// than trusted. constructEvent needs the exact raw request body bytes to recompute the
// HMAC — a previously-parsed-and-reserialized JSON string will not verify correctly.
export function verifyStripeWebhookEvent(rawBody: string, signature: string | null): Stripe.Event | null {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[stripe-webhook] STRIPE_WEBHOOK_SECRET is not configured — rejecting event (fail closed).");
    return null;
  }

  if (!signature) {
    console.error("[stripe-webhook] Missing stripe-signature header.");
    return null;
  }

  try {
    const stripe = getStripeClient();
    return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("[stripe-webhook] Signature verification failed:", err);
    return null;
  }
}
