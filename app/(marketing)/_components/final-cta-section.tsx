"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { DemoModal } from "../../../components/demo-showcase/demo-modal";

export function FinalCtaSection({
  dict,
  locale,
  onLocaleChange,
}: {
  dict: LanguageDictionary;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="mx-auto max-w-5xl px-6 py-[3.75rem]">
      <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500 to-emerald-600 px-8 py-16 text-center shadow-xl shadow-emerald-500/20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{dict.marketing.finalCta.headline}</h2>
        <p className="mx-auto mt-3 max-w-xl text-emerald-100">{dict.marketing.finalCta.subheadline}</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:bg-emerald-50"
        >
          <PlayCircle className="h-4 w-4" />
          {dict.marketing.finalCta.watchDemoButton}
        </button>
      </div>

      <DemoModal open={open} onClose={() => setOpen(false)} dict={dict} locale={locale} onLocaleChange={onLocaleChange} />
    </section>
  );
}
