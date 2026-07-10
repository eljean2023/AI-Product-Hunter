import { redirect } from "next/navigation";
import { requireSession } from "../../../../lib/auth/session";
import { createCheckoutSession, AlreadySubscribedError } from "../../../../lib/stripe/subscriptions";
import { getAppUrl } from "../../../../lib/url";
import { resolveRequestCurrency } from "../../../../lib/currency/detectCurrency";

const VALID_PLANS = new Set(["STARTER", "PROFESSIONAL"]);

export default async function BillingCheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; currency?: string }> }) {
  const { plan, currency: explicitCurrency } = await searchParams;
  const session = await requireSession();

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
    redirect("/dashboard/billing?error=checkout_failed");
  }

  redirect(url);
}
