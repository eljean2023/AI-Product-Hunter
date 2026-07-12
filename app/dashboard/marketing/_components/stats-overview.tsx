import { CalendarDays, CheckCircle2, Gauge, LayoutTemplate, Percent, Send, XCircle } from "lucide-react";
import { StatCard } from "../../_components/stat-card";
import type { LanguageDictionary } from "../../../../utils/languages";

export interface MarketingOverviewStats {
  templatesCreated: number;
  sentToday: number;
  sentThisMonth: number;
  successful: number;
  failed: number;
  successRate: number;
  dailyRemaining: number | null;
}

export function StatsOverview({ stats, dict }: { stats: MarketingOverviewStats; dict: LanguageDictionary }) {
  const t = dict.marketingCenter.overview;
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t.sectionTitle}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t.templatesCreated} value={stats.templatesCreated} icon={LayoutTemplate} />
        <StatCard label={t.emailsSentToday} value={stats.sentToday} icon={Send} accent />
        <StatCard label={t.emailsSentThisMonth} value={stats.sentThisMonth} icon={CalendarDays} />
        <StatCard label={t.successful} value={stats.successful} icon={CheckCircle2} accent />
        <StatCard label={t.failed} value={stats.failed} icon={XCircle} />
        <StatCard label={t.successRate} value={`${stats.successRate}%`} icon={Percent} />
        <StatCard label={t.dailyRemaining} value={stats.dailyRemaining === null ? t.unlimited : stats.dailyRemaining} icon={Gauge} />
      </div>
    </section>
  );
}
