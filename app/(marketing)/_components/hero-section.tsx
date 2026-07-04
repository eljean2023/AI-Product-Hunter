"use client";

import Link from "next/link";
import { ArrowRight, Rocket } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { TrustBadges } from "./trust-badges";
import { WatchDemoButton } from "./watch-demo-button";

export function HeroSection({
  dict,
  locale,
  onLocaleChange,
  onOpenBookDemo,
}: {
  dict: LanguageDictionary;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onOpenBookDemo: () => void;
}) {
  return (
    <section id="hero" className="animate-fade-in-up mx-auto max-w-4xl px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl">
        {dict.marketing.hero.headline}
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-400">{dict.marketing.hero.subheadline}</p>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/register"
          className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-medium text-white shadow-sm shadow-emerald-500/20 transition-colors duration-200 hover:bg-emerald-600"
        >
          <Rocket className="h-4 w-4" />
          {dict.marketing.hero.primaryCtaGetStarted}
        </Link>
        <button
          type="button"
          onClick={onOpenBookDemo}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition-colors duration-200 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-900"
        >
          {dict.marketing.hero.primaryCtaBookDemo}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">{dict.marketing.hero.trustMicrocopy}</p>

      <WatchDemoButton dict={dict} locale={locale} onLocaleChange={onLocaleChange} />

      <TrustBadges dict={dict} />
    </section>
  );
}
