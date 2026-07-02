"use client";

import Link from "next/link";
import { Bot } from "lucide-react";
import type { Locale, LanguageDictionary } from "../../../utils/languages";
import { LocaleToggle } from "../../../components/locale-toggle";

export function MarketingHeader({
  locale,
  onLocaleChange,
  dict,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  dict: LanguageDictionary;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-emerald-400" />
          <span className="text-lg font-semibold tracking-tight text-slate-50">{dict.nav.appName}</span>
        </div>

        <div className="flex items-center gap-3">
          <LocaleToggle locale={locale} onChange={onLocaleChange} className="hidden sm:flex" />
          <Link
            href="/login"
            className="hidden text-sm font-medium text-slate-300 transition-colors hover:text-emerald-300 sm:inline-block"
          >
            {dict.marketing.header.login}
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/20"
          >
            {dict.marketing.header.getStarted}
          </Link>
        </div>
      </div>
    </header>
  );
}
