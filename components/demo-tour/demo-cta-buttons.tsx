"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { PlanPicker } from "../billing/plan-picker";
import { usePublicPlans } from "../../lib/plans/use-public-plans";

interface DemoCtaButtonsProps {
  requestDemoLabel: string;
  contactSalesLabel: string;
  startTrialLabel: string;
  backToHomeLabel: string;
  dict: LanguageDictionary;
  locale: Locale;
}

export function DemoCtaButtons({
  requestDemoLabel,
  contactSalesLabel,
  startTrialLabel,
  backToHomeLabel,
  dict,
  locale,
}: DemoCtaButtonsProps) {
  const plans = usePublicPlans();

  return (
    <div className="flex flex-col items-center gap-5">
      {plans.length > 0 && (
        <div className="w-full max-w-2xl text-left">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            {dict.marketing.pricing.title}
          </p>
          <PlanPicker
            plans={plans}
            locale={locale}
            renderAction={(plan) => (
              <Link
                href={`/dashboard/billing/checkout?plan=${plan.code}`}
                className="block w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-3 py-2 text-center text-sm font-semibold text-slate-950 transition-all duration-200 hover:brightness-110"
              >
                {dict.marketing.pricing.plans.find((p) => p.name === plan.name)?.cta ?? "Get Started"}
              </Link>
            )}
          />
        </div>
      )}

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/register"
          className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-center text-sm font-semibold text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 sm:w-auto"
        >
          {startTrialLabel}
        </Link>
        <Link
          href="/#lead-intake"
          className="w-full rounded-lg border border-emerald-500/30 px-6 py-3 text-center text-sm font-semibold text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10 sm:w-auto"
        >
          {requestDemoLabel}
        </Link>
        <Link
          href="/#lead-intake"
          className="w-full rounded-lg border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-300 transition-colors duration-200 hover:bg-slate-800 sm:w-auto"
        >
          {contactSalesLabel}
        </Link>
      </div>
      <Link
        href="/"
        className="flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors duration-200 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {backToHomeLabel}
      </Link>
    </div>
  );
}
