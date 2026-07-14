import { Clock, ListOrdered, TrendingUp, Zap } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";

const BENEFIT_ICONS = [Zap, TrendingUp, ListOrdered, Clock];

export function RoiSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="border-y border-slate-200 bg-white/60 py-[3.75rem] dark:border-slate-900 dark:bg-slate-900/20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.marketing.roi.title}</h2>
          <p className="mt-4 text-lg font-medium text-emerald-700 dark:text-emerald-300">{dict.marketing.roi.highlight}</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {dict.marketing.roi.benefits.map((benefit, index) => {
            const Icon = BENEFIT_ICONS[index];
            return (
              <Card key={benefit.title}>
                <Icon className="h-5 w-5 text-emerald-500" />
                <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{benefit.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{benefit.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
