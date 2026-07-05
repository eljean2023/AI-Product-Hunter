// Thin accessor around the official Stripe Node SDK. Lazy so importing this module never
// throws at cold start / build time when STRIPE_SECRET_KEY isn't configured yet — only
// code paths that actually try to call Stripe should fail, mirroring the old PayPal
// client's requireCredentials() deferred-throw pattern.
import Stripe from "stripe";

let cachedClient: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (cachedClient) return cachedClient;

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }

  cachedClient = new Stripe(secretKey);
  return cachedClient;
}
