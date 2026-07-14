import { redirect } from "next/navigation";
import { requireBillingAccess } from "../../../../lib/auth/session";
import { createCheckoutSession, AlreadySubscribedError } from "../../../../lib/stripe/subscriptions";
import { getAppUrl } from "../../../../lib/url";
import { resolveRequestCurrency } from "../../../../lib/currency/detectCurrency";

const VALID_PLANS = new Set(["STARTER", "PROFESSIONAL"]);

export default async function BillingCheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; currency?: string }> }) {
  const { plan, currency: explicitCurrency } = await searchParams;
  const session = await requireBillingAccess();

  if (!plan || !VALID_PLANS.has(plan)) {
    redirect("/dashboard/billing");
  }

  const appUrl = getAppUrl();
  const currency = await resolveRequestCurrency(explicitCurrency);

  let url: string;
  try {
    const result = await createCheckoutSession({
      planCode: plan,
      userId: session.user.id,
      companyId: session.user.companyId,
      successUrl: `${appUrl}/dashboard/billing`,
      cancelUrl: `${appUrl}/dashboard/billing`,
      currency,
    });
    url = result.url;
  } catch (err) {
    // Duplicate-subscription safeguard (see createCheckoutSession) — surface a specific
    // message instead of the generic "checkout failed" one so the customer understands why.
    if (err instanceof AlreadySubscribedError) {
      redirect("/dashboard/billing?error=already_subscribed");
    }
    console.error("[stripe-checkout] Failed to create checkout session:", err);
    // TEMPORARY (dev-only) — surface the real exception message so we can diagnose the MXN
    // checkout failure instead of guessing. Remove this `debug` param once root-caused; it
    // must never leak Stripe error details in production.
    if (process.env.NODE_ENV !== "production") {
      const message = err instanceof Error ? err.message : String(err);
      redirect(`/dashboard/billing?error=checkout_failed&debug=${encodeURIComponent(message)}`);
    }
    redirect("/dashboard/billing?error=checkout_failed");
  }

  redirect(url);
}
