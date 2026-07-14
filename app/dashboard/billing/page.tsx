import Link from "next/link";
import { redirect } from "next/navigation";
import { requireBillingAccess } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { SubscriptionPlanCode } from "../../../generated/prisma/client";
import { retrieveCheckoutSession } from "../../../lib/stripe/subscriptions";
import { activateFromCheckoutSession } from "../../../lib/stripe/webhookHandlers";
import { getBillingHistoryForCompany } from "../../../lib/subscriptions/queries";
import { getSubscriptionBadge } from "../../../lib/subscriptions/badge";
import { getLeadUsage } from "../../../lib/leads/queries";
import { getTrialDaysRemaining, isTrialActive } from "../../../lib/subscriptions/trial";
import { resolveRequestCurrency } from "../../../lib/currency/detectCurrency";
import { findLocalizedPrice } from "../../../lib/pricing/findLocalizedPrice";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { Badge } from "../../../components/ui/badge";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { PlanPicker, type PlanPickerPlan } from "../../../components/billing/plan-picker";
import { ManageSubscriptionModalTrigger } from "./_components/manage-subscription-modal";
import { UpgradePlanPicker } from "./_components/upgrade-plan-picker";
import { LeadUsageMeter } from "../_components/lead-usage-meter";

// Stripe Checkout's success_url lands here with ?session_id=... before the webhook
// necessarily arrives. Pulling the session directly and re-running the same activation
// logic the webhook uses means the plan/status shown below is fresh instead of waiting on
// webhook delivery — the webhook event, if it does arrive shortly after, just re-applies
// the same (idempotent) update.
async function refreshFromReturnedSession(sessionId: string): Promise<void> {
  try {
    const session = await retrieveCheckoutSession(sessionId);
    if (session.payment_status === "paid" || session.status === "complete") {
      await prisma.$transaction(async (tx) => {
        await activateFromCheckoutSession(tx, session);
      });
    }
  } catch (err) {
    console.error(`[billing] Failed to refresh status for returned checkout session ${sessionId}:`, err);
  }
}

const PLAN_LABELS: Record<string, string> = { FREE: "Free", STARTER: "Starter", PROFESSIONAL: "Professional" };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; session_id?: string; payment?: string; debug?: string; currency?: string }>;
}) {
  const { error, session_id, payment, debug, currency: currencyParam } = await searchParams;
  const session = await requireBillingAccess();
  const locale = await getLocale();
  const { billing, aiGuide } = getDictionary(locale);

  if (session_id) {
    await refreshFromReturnedSession(session_id);
    redirect("/dashboard/billing?payment=success");
  }

  const [company, billingHistory, paidPlans] = await Promise.all([
    prisma.company.findUnique({ where: { id: session.user.companyId } }),
    getBillingHistoryForCompany(session.user.companyId),
    prisma.subscriptionPlan.findMany({
      where: { code: { in: [SubscriptionPlanCode.STARTER, SubscriptionPlanCode.PROFESSIONAL] } },
      orderBy: { monthlyPrice: "asc" },
      include: { prices: true },
    }),
  ]);

  const planCode = company?.subscriptionPlanCode ?? "FREE";
  const trialActive = company ? isTrialActive(company) : false;
  const usage = await getLeadUsage(session.user.companyId, planCode, trialActive);
  const trialDaysRemaining = company ? getTrialDaysRemaining(company) : null;
  // Distinguishes "trial ran out, never subscribed" from a paid company that later canceled and
  // whose grace period expired — both collapse to EXPIRED, but only the former ever had no
  // stripeSubscriptionId and should see trial-specific messaging here.
  const trialExpired =
    !trialActive && !!company?.trialEndsAt && !company?.stripeSubscriptionId && company?.subscriptionStatus !== "ACTIVE";
  // A paid company displays in whatever currency its live Stripe subscription actually bills in
  // (persisted by the webhook handlers onto Company.currency — see lib/stripe/webhookHandlers.ts).
  // Only a FREE/pre-checkout company has no subscription currency yet, so that case falls back to
  // request-based currency detection instead — preferring the `?currency=` the registration
  // redirect carries forward (the currency the visitor was actually quoted earlier in the flow)
  // over a from-scratch geo guess, so a landing-page MXN quote can't silently become USD here.
  const displayCurrency = planCode === "FREE" ? await resolveRequestCurrency(currencyParam) : company?.currency ?? "USD";
  const plans: PlanPickerPlan[] = paidPlans.map((plan) => {
    const localized = findLocalizedPrice(plan.prices, displayCurrency);
    return {
      code: plan.code,
      name: plan.name,
      monthlyPrice: localized ? Number(localized.monthlyPrice) : Number(plan.monthlyPrice),
      setupFee: localized ? Number(localized.setupFee) : Number(plan.setupFee),
      currency: localized ? localized.currency : plan.currency,
      maxUsers: plan.maxUsers,
      smsEnabled: plan.smsEnabled,
      whatsappEnabled: plan.whatsappEnabled,
      apiEnabled: plan.apiEnabled,
    };
  });
  const badge = getSubscriptionBadge({
    subscriptionStatus: company?.subscriptionStatus ?? "TRIAL",
    subscriptionPlanCode: planCode,
  });
  const daysRemaining = company?.currentPeriodEnd
    ? Math.max(0, Math.ceil((company.currentPeriodEnd.getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
    : null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{billing.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{billing.subtitle}</p>
      </div>

      <AIGuide labels={aiGuide.common} content={aiGuide.billing} />

      {error === "checkout_failed" && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {billing.errorCheckoutFailed}
          {/* TEMPORARY (dev-only) — remove once the MXN checkout failure is root-caused. */}
          {debug && process.env.NODE_ENV !== "production" && (
            <p className="mt-2 border-t border-red-500/30 pt-2 font-mono text-xs">{debug}</p>
          )}
        </div>
      )}

      {error === "already_subscribed" && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          {billing.errorAlreadySubscribed}
        </div>
      )}

      {payment === "success" && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          {billing.paymentSuccess.replace("{plan}", PLAN_LABELS[planCode] ?? planCode)}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80">
        <p className="text-sm text-slate-500">{billing.currentPlanLabel}</p>
        <div className="mt-1 flex items-center gap-2">
          <p className="text-xl font-semibold text-slate-900 dark:text-slate-50">{PLAN_LABELS[planCode] ?? planCode}</p>
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </div>
        {company?.currentPeriodEnd && (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {billing.nextBillingDate.replace("{date}", company.currentPeriodEnd.toLocaleDateString())}
            {daysRemaining !== null && ` — ${billing.daysRemaining.replace("{days}", String(daysRemaining))}`}
          </p>
        )}

        {trialDaysRemaining !== null && (
          <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
            {billing.trialDaysRemaining.replace("{days}", String(trialDaysRemaining))}
          </p>
        )}

        {trialExpired && (
          <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">{billing.trialExpired}</p>
        )}

        <div className="mt-4">
          <LeadUsageMeter usage={usage} />
        </div>

        {company?.stripeSubscriptionId && (
          <div className="mt-6">
            <ManageSubscriptionModalTrigger
              subscriptionStatus={company.subscriptionStatus}
              subscriptionPlanCode={planCode}
              stripeSubscriptionId={company.stripeSubscriptionId}
              currentPeriodEnd={company.currentPeriodEnd?.toISOString() ?? null}
              locale={locale}
            />
          </div>
        )}
      </div>

      {plans.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{billing.plansTitle}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {planCode === "FREE" ? billing.plansSubtitleFree : billing.plansSubtitlePaid}
          </p>
          <div className="mt-4">
            {planCode === "FREE" ? (
              <PlanPicker
                plans={plans}
                locale={locale}
                renderAction={(plan) => (
                  <Link
                    href={`/dashboard/billing/checkout?plan=${plan.code}${displayCurrency ? `&currency=${displayCurrency}` : ""}`}
                    className="block w-full rounded-lg bg-emerald-500 px-3 py-2 text-center text-sm font-medium text-white hover:bg-emerald-600"
                  >
                    {billing.choosePlanButton.replace("{plan}", plan.name)}
                  </Link>
                )}
              />
            ) : (
              <UpgradePlanPicker plans={plans} currentPlanCode={planCode} locale={locale} />
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-emerald-500/10 dark:bg-slate-950/80">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{billing.billingHistoryTitle}</h2>

        {billingHistory.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{billing.billingHistoryEmpty}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                  <th className="py-2 pr-4 font-medium">{billing.billingHistoryColumns.date}</th>
                  <th className="py-2 pr-4 font-medium">{billing.billingHistoryColumns.amount}</th>
                  <th className="py-2 pr-4 font-medium">{billing.billingHistoryColumns.status}</th>
                  <th className="py-2 pr-4 font-medium">{billing.billingHistoryColumns.transactionId}</th>
                  <th className="py-2 pr-0 font-medium">{billing.billingHistoryColumns.subscriptionId}</th>
                </tr>
              </thead>
              <tbody>
                {billingHistory.map((entry) => (
                  <tr key={entry.id} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                    <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{entry.createdAt.toLocaleDateString()}</td>
                    <td className="py-2 pr-4 font-medium text-slate-900 dark:text-slate-50">
                      {entry.currency} {entry.amount.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4">
                      <Badge variant={entry.status === "COMPLETED" || entry.status === "ACTIVATED" ? "success" : "warning"}>
                        {entry.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 font-mono text-xs text-slate-500">{entry.stripePaymentId}</td>
                    <td className="py-2 pr-0 font-mono text-xs text-slate-500">{entry.stripeSubscriptionId ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
