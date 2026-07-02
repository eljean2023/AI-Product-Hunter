import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

export function FinalCtaSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <div className="rounded-3xl border border-blue-600/20 bg-gradient-to-br from-blue-600 to-blue-700 px-8 py-16 text-center shadow-xl shadow-blue-600/20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{dict.marketing.finalCta.headline}</h2>
        <p className="mx-auto mt-3 max-w-xl text-blue-100">{dict.marketing.finalCta.subheadline}</p>
        <Link
          href="#demo"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition-colors duration-200 hover:bg-blue-50"
        >
          {dict.marketing.finalCta.button}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
