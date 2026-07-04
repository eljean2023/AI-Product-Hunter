import { paypalFetch } from "./client";

interface PayPalProduct {
  id: string;
}

// PayPal billing plans must belong to a "Product". We only ever need one (this app's
// subscription line), so PAYPAL_PRODUCT_ID should be set once and reused; if it's absent
// we create it lazily and log the id so it can be persisted, rather than silently
// creating a new product on every cold start.
export async function ensureProduct(): Promise<string> {
  const configured = process.env.PAYPAL_PRODUCT_ID;
  if (configured) {
    return configured;
  }

  const product = await paypalFetch<PayPalProduct>("/v1/catalogs/products", {
    method: "POST",
    body: JSON.stringify({
      name: "AI Sales Assistant Subscription",
      description: "Recurring subscription billing for AI Sales Assistant plans.",
      type: "SERVICE",
      category: "SOFTWARE",
    }),
  });

  console.warn(
    `[paypal] Created PayPal product ${product.id} — set PAYPAL_PRODUCT_ID=${product.id} in your environment so this isn't recreated on the next cold start.`,
  );
  return product.id;
}
