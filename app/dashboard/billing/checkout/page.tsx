import { redirect } from "next/navigation";
import { requireSession } from "../../../../lib/auth/session";
import { createCheckoutSession } from "../../../../lib/stripe/subscriptions";
import { getAppUrl } from "../../../../lib/url";

const VALID_PLANS = new Set(["STARTER", "PROFESSIONAL"]);

export default async function BillingCheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const session = await requireSession();

  if (!plan || !VALID_PLANS.has(plan)) {
    redirect("/dashboard/billing");
  }

  const appUrl = getAppUrl();

  let url: string;
  try {
    const result = await createCheckoutSession({
      planCode: plan,
      userId: session.user.id,
      companyId: session.user.companyId,
      successUrl: `${appUrl}/dashboard/billing`,
      cancelUrl: `${appUrl}/dashboard/billing`,
    });
    url = result.url;
  } catch (err) {
    console.error("[stripe-checkout] Failed to create checkout session:", err);
    redirect("/dashboard/billing?error=checkout_failed");
  }

  redirect(url);
}
