import { Percent, TrendingUp, BarChart3, Tag } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";
import { cn } from "../../../lib/cn";
import { OpportunityGauge } from "../../../components/products/opportunity-gauge";

const SIGNAL_ICONS = [Percent, TrendingUp, BarChart3, Tag];

const RECOMMENDATION_ACCENTS = [
  "border-t-emerald-500",
  "border-t-sky-500",
  "border-t-amber-500",
  "border-t-red-500",
];

export function OpportunityScoreSection({ dict }: { dict: LanguageDictionary }) {
  const { opportunityScore } = dict.marketing;

  return (
    <section className="mx-auto max-w-6xl px-6 py-[3.75rem]">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">{opportunityScore.title}</h2>
        <p className="mt-3 text-stone-600 dark:text-stone-400">{opportunityScore.subtitle}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,280px)_1fr] lg:items-center">
        <Card className="flex flex-col items-center gap-4 text-center">
          <OpportunityGauge score={87} label="Opportunity Score" size={140} />
          <p className="text-xs uppercase tracking-wide text-stone-500">{opportunityScore.signalsTitle}</p>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          {opportunityScore.signals.map((signal, index) => {
            const Icon = SIGNAL_ICONS[index % SIGNAL_ICONS.length];
            return (
              <Card key={signal.title} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10">
                  <Icon className="h-4 w-4 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">{signal.title}</h3>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{signal.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="mt-14">
        <h3 className="text-center text-lg font-semibold text-stone-900 dark:text-stone-100">{opportunityScore.recommendationsTitle}</h3>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {opportunityScore.recommendations.map((rec, index) => (
            <Card key={rec.label} className={cn("border-t-4", RECOMMENDATION_ACCENTS[index % RECOMMENDATION_ACCENTS.length])}>
              <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100">{rec.label}</h4>
              <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{rec.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
