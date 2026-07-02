import Link from "next/link";
import { ArrowRight, PlayCircle, Rocket } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";

export function HeroSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-4xl px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
        {dict.marketing.hero.headline}
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">{dict.marketing.hero.subheadline}</p>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/register"
          className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-6 py-3 text-sm font-medium text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/20"
        >
          <Rocket className="h-4 w-4" />
          {dict.marketing.hero.primaryCtaGetStarted}
        </Link>
        <a
          href="#demo"
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-medium text-slate-200 transition-colors duration-200 hover:border-slate-600 hover:bg-slate-900"
        >
          {dict.marketing.hero.primaryCtaBookDemo}
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>

      <a
        href="#demo"
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-emerald-300"
      >
        <PlayCircle className="h-4 w-4" />
        {dict.marketing.hero.secondaryCtaWatchDemo}
      </a>
    </section>
  );
}
