import Link from "next/link";
import { Check, Star } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { cn } from "../../../lib/cn";
import { formatPlanPrice } from "../../../lib/pricing/formatPlanPrice";

// Maps the pricing copy's display name to the SubscriptionPlanCode used by checkout/registration.
const CHECKOUT_PLAN_CODES: Record<string, string> = {
  Starter: "STARTER",
  Professional: "PROFESSIONAL",
};

interface LivePlanPrice {
  amount: number;
  currency: string;
}

export function PricingSection({
  dict,
  isLoggedIn,
  locale,
  livePrices,
  checkoutCurrency,
}: {
  dict: LanguageDictionary;
  isLoggedIn: boolean;
  locale: Locale;
  livePrices: Record<string, LivePlanPrice>;
  checkoutCurrency?: string | null;
}) {
  return (
    <section className="border-y border-slate-200 bg-white/60 py-[3.75rem] dark:border-slate-900 dark:bg-slate-900/20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.marketing.pricing.title}</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.pricing.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {dict.marketing.pricing.plans.map((plan) => {
            const planCode = CHECKOUT_PLAN_CODES[plan.name];
            const livePrice = planCode ? livePrices[planCode] : undefined;
            const price = livePrice ? formatPlanPrice(livePrice.amount, livePrice.currency, locale) : plan.price;

            return (
            <div
              key={plan.name}
              className={cn(
                "relative flex flex-col rounded-2xl border p-8 backdrop-blur-md",
                plan.featured
                  ? "border-emerald-500/50 bg-emerald-500/5 shadow-lg shadow-emerald-500/10 dark:border-emerald-500/20 dark:bg-slate-950/80 dark:shadow-2xl dark:backdrop-blur-2xl"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/40",
              )}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-medium text-white shadow-sm shadow-emerald-500/30">
                  <Star className="h-3 w-3 fill-current" />
                  {dict.marketing.pricing.mostPopularLabel}
                </span>
              )}
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold text-slate-900 dark:text-slate-50">{price}</span>
                {plan.priceSuffix && <span className="text-sm text-slate-500">{plan.priceSuffix}</span>}
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{plan.description}</p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {dict.marketing.pricing.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                    {feature}
                  </li>
                ))}
              </ul>

              {(() => {
                // Carried into both the logged-in checkout link and the registration link so
                // the currency the visitor was quoted here (e.g. MXN) survives into
                // register -> billing -> checkout instead of being re-detected from scratch at
                // each step, which only coincidentally lands on the same currency.
                const currencySuffix = checkoutCurrency ? `&currency=${checkoutCurrency}` : "";
                const href = planCode
                  ? isLoggedIn
                    ? `/dashboard/billing/checkout?plan=${planCode}${currencySuffix}`
                    : `/register?plan=${planCode}${currencySuffix}`
                  : "/register";
                return (
                  <Link
                    href={href}
                    className={cn(
                      "mt-8 flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200",
                      plan.featured
                        ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-600"
                        : "border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-900",
                    )}
                  >
                    {plan.cta}
                  </Link>
                );
              })()}
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
