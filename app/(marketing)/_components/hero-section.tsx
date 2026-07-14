"use client";

import Link from "next/link";
import { Rocket } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { TrustBadges } from "./trust-badges";
import { WatchDemoButton } from "./watch-demo-button";

export function HeroSection({
  dict,
  locale,
  onLocaleChange,
}: {
  dict: LanguageDictionary;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  return (
    <section id="hero" className="animate-fade-in-up mx-auto max-w-4xl px-6 py-[4.5rem] text-center">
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
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">{dict.marketing.hero.trustMicrocopy}</p>

      <WatchDemoButton dict={dict} locale={locale} onLocaleChange={onLocaleChange} />

      <TrustBadges dict={dict} />
    </section>
  );
}
