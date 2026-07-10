import { CalendarDays, CheckCircle2, Gauge, LayoutTemplate, Percent, Send, XCircle } from "lucide-react";
import { StatCard } from "../../_components/stat-card";

export interface MarketingOverviewStats {
  templatesCreated: number;
  sentToday: number;
  sentThisMonth: number;
  successful: number;
  failed: number;
  successRate: number;
  dailyRemaining: number | null;
}

export function StatsOverview({ stats }: { stats: MarketingOverviewStats }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Overview</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Templates Created" value={stats.templatesCreated} icon={LayoutTemplate} />
        <StatCard label="Emails Sent Today" value={stats.sentToday} icon={Send} accent />
        <StatCard label="Emails Sent This Month" value={stats.sentThisMonth} icon={CalendarDays} />
        <StatCard label="Successful" value={stats.successful} icon={CheckCircle2} accent />
        <StatCard label="Failed" value={stats.failed} icon={XCircle} />
        <StatCard label="Success Rate" value={`${stats.successRate}%`} icon={Percent} />
        <StatCard label="Daily Remaining" value={stats.dailyRemaining === null ? "Unlimited" : stats.dailyRemaining} icon={Gauge} />
      </div>
    </section>
  );
}
