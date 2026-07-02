import Link from "next/link";
import { Check } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { cn } from "../../../lib/cn";

export function PricingSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="border-y border-slate-200 bg-white/60 py-20 dark:border-slate-900 dark:bg-slate-900/20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.marketing.pricing.title}</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.pricing.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {dict.marketing.pricing.plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col rounded-2xl border p-8 backdrop-blur-md",
                plan.featured
                  ? "border-emerald-500/50 bg-emerald-500/5 shadow-lg shadow-emerald-500/10"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/40",
              )}
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold text-slate-900 dark:text-slate-50">{plan.price}</span>
                {plan.priceSuffix && <span className="text-sm text-slate-500">{plan.priceSuffix}</span>}
              </div>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{plan.description}</p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {dict.marketing.pricing.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/register"
                className={cn(
                  "mt-8 flex items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors duration-200",
                  plan.featured
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-900",
                )}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
