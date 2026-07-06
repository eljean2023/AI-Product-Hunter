"use client";

import Link from "next/link";
import { Bot } from "lucide-react";
import type { Locale, LanguageDictionary } from "../../../utils/languages";
import type { Theme } from "../../../lib/theme/cookie";
import { LocaleToggle } from "../../../components/locale-toggle";
import { ThemeToggle } from "../../../components/theme-toggle";

export function MarketingHeader({
  locale,
  onLocaleChange,
  dict,
  theme,
  onOpenContactSales,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  dict: LanguageDictionary;
  theme: Theme;
  onOpenContactSales: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-slate-50/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-emerald-500" />
          <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.nav.appName}</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle theme={theme} />
          <LocaleToggle locale={locale} onChange={onLocaleChange} className="hidden sm:flex" />
          <Link
            href="/login"
            className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-emerald-500 dark:text-slate-300 dark:hover:text-emerald-300 sm:inline-block"
          >
            {dict.marketing.header.login}
          </Link>
          <button
            type="button"
            onClick={onOpenContactSales}
            className="hidden text-sm font-medium text-slate-600 transition-colors hover:text-emerald-500 dark:text-slate-300 dark:hover:text-emerald-300 lg:inline-block"
          >
            {dict.marketing.header.contactSales}
          </button>
          <Link
            href="/register"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-emerald-500/20 transition-colors duration-200 hover:bg-emerald-600"
          >
            {dict.marketing.header.getStarted}
          </Link>
        </div>
      </div>
    </header>
  );
}
