"use client";

import { ArrowRight } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

export function FinalCtaSection({
  dict,
  onOpenBookDemo,
}: {
  dict: LanguageDictionary;
  onOpenBookDemo: () => void;
}) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500 to-emerald-600 px-8 py-16 text-center shadow-xl shadow-emerald-500/20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{dict.marketing.finalCta.headline}</h2>
        <p className="mx-auto mt-3 max-w-xl text-emerald-100">{dict.marketing.finalCta.subheadline}</p>
        <button
          type="button"
          onClick={onOpenBookDemo}
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-emerald-700 transition-colors duration-200 hover:bg-emerald-50"
        >
          {dict.marketing.finalCta.button}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
