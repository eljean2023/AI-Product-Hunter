"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { DemoModal } from "../../../components/demo-showcase/demo-modal";

interface WatchDemoButtonProps {
  dict: LanguageDictionary;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}

export function WatchDemoButton({ dict, locale, onLocaleChange }: WatchDemoButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-300"
      >
        <PlayCircle className="h-4 w-4" />
        {dict.marketing.hero.secondaryCtaWatchDemo}
      </button>

      <DemoModal open={open} onClose={() => setOpen(false)} dict={dict} locale={locale} onLocaleChange={onLocaleChange} />
    </>
  );
}
