import { redirect } from "next/navigation";
import { requireSession } from "../../../../lib/auth/session";
import { createSubscription } from "../../../../lib/paypal/subscriptions";

const VALID_PLANS = new Set(["STARTER", "PROFESSIONAL"]);

function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export default async function BillingCheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const session = await requireSession();

  if (!plan || !VALID_PLANS.has(plan)) {
    redirect("/dashboard/billing");
  }

  const appUrl = getAppUrl();

  let approveUrl: string;
  try {
    const result = await createSubscription({
      planCode: plan,
      userId: session.user.id,
      companyId: session.user.companyId,
      email: session.user.email,
      name: session.user.name,
      returnUrl: `${appUrl}/dashboard/billing/return`,
      cancelUrl: `${appUrl}/dashboard/billing`,
    });
    approveUrl = result.approveUrl;
  } catch (err) {
    console.error("[paypal-checkout] Failed to create subscription:", err);
    redirect("/dashboard/billing?error=checkout_failed");
  }

  redirect(approveUrl);
}
