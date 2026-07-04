import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { getSubscription } from "../../../lib/paypal/subscriptions";
import { dispatchPayPalWebhookEvent } from "../../../lib/paypal/webhookHandlers";

// PayPal's return_url lands here with ?subscription_id=... before the webhook necessarily
// arrives. Pulling the subscription directly and re-running the same activation logic the
// webhook uses means the plan/status shown below is fresh instead of waiting on webhook
// delivery — the webhook event, if it does arrive shortly after, just re-applies the same
// (idempotent) update.
async function refreshFromReturnedSubscription(subscriptionId: string): Promise<void> {
  try {
    const subscription = await getSubscription(subscriptionId);
    if (subscription.status === "ACTIVE") {
      await prisma.$transaction(async (tx) => {
        await dispatchPayPalWebhookEvent(tx, "BILLING.SUBSCRIPTION.ACTIVATED", subscription);
      });
    }
  } catch (err) {
    console.error(`[billing] Failed to refresh status for returned subscription ${subscriptionId}:`, err);
  }
}

const PLAN_LABELS: Record<string, string> = { FREE: "Free", STARTER: "Starter", PROFESSIONAL: "Professional" };
const UPGRADE_TARGETS: Record<string, string | null> = { FREE: "STARTER", STARTER: "PROFESSIONAL", PROFESSIONAL: null };
// Downgrading to FREE isn't offered here (it has no PayPal plan to check out into) —
// that path goes through cancellation, handled by Super Admin > Subscriptions > Customers.
const DOWNGRADE_TARGETS: Record<string, string | null> = { FREE: null, STARTER: null, PROFESSIONAL: "STARTER" };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; subscription_id?: string }>;
}) {
  const { error, subscription_id } = await searchParams;
  const session = await requireSession();

  if (subscription_id) {
    await refreshFromReturnedSubscription(subscription_id);
    redirect("/dashboard/billing");
  }

  const company = await prisma.company.findUnique({ where: { id: session.user.companyId } });

  const planCode = company?.subscriptionPlanCode ?? "FREE";
  const upgradeTarget = UPGRADE_TARGETS[planCode];
  const downgradeTarget = DOWNGRADE_TARGETS[planCode];

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">Billing</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Manage your subscription plan.</p>
      </div>

      {error === "checkout_failed" && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          Something went wrong starting checkout. Please try again.
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80">
        <p className="text-sm text-slate-500">Current plan</p>
        <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50">{PLAN_LABELS[planCode] ?? planCode}</p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Status: {company?.subscriptionStatus ?? "TRIAL"}</p>
        {company?.currentPeriodEnd && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Next billing date: {company.currentPeriodEnd.toLocaleDateString()}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          {upgradeTarget && (
            <Link
              href={`/dashboard/billing/checkout?plan=${upgradeTarget}`}
              className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-600"
            >
              Upgrade to {PLAN_LABELS[upgradeTarget]}
            </Link>
          )}
          {downgradeTarget && (
            <Link
              href={`/dashboard/billing/checkout?plan=${downgradeTarget}`}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Downgrade to {PLAN_LABELS[downgradeTarget]}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
