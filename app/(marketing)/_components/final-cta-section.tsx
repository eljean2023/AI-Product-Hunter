import Link from "next/link";
import { Rocket } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

export function FinalCtaSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-[3.75rem]">
      <div className="rounded-3xl border border-orange-500/20 bg-gradient-to-br from-orange-500 to-orange-600 px-8 py-16 text-center shadow-xl shadow-orange-500/20">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{dict.marketing.finalCta.headline}</h2>
        <p className="mx-auto mt-3 max-w-xl text-orange-100">{dict.marketing.finalCta.subheadline}</p>
        <Link
          href="/register"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-orange-700 transition-colors duration-200 hover:bg-orange-50"
        >
          <Rocket className="h-4 w-4" />
          {dict.marketing.finalCta.ctaButton}
        </Link>
      </div>
    </section>
  );
}
