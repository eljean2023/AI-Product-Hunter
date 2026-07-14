import { BarChart3, CalendarCheck2, Globe2, MessageSquareText, UsersRound, Zap } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";

const FEATURE_ICONS = [Zap, CalendarCheck2, Globe2, MessageSquareText, BarChart3, UsersRound];

export function FeaturesSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-[3.75rem]">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.marketing.features.title}</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.features.subtitle}</p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dict.marketing.features.items.map((item, index) => {
          const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
          return (
            <Card key={item.title} className="transition-shadow duration-200 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <Icon className="h-5 w-5 text-emerald-500" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.description}</p>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
