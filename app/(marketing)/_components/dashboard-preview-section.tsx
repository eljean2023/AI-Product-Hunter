import { Flame, Gauge, TrendingUp, Users } from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { HotLeadBadge } from "../../../components/ui/hot-lead-badge";

const PREVIEW_STATS = [
  { icon: Users, label: "Total Leads", value: "128" },
  { icon: Flame, label: "Hot Leads", value: "34" },
  { icon: Gauge, label: "Avg. Score", value: "76" },
  { icon: TrendingUp, label: "New Today", value: "9" },
];

const PREVIEW_LEADS = [
  { name: "Sarah Whitfield", company: "Brightsmile Dental Group", score: 92, status: "Scheduled" },
  { name: "Marcus Chen", company: "Chen Realty Partners", score: 78, status: "Qualified" },
  { name: "James Okafor", company: "Okafor Holdings", score: 95, status: "Scheduled" },
  { name: "Isabella Ortiz", company: "Ortiz Consulting", score: 45, status: "Pending" },
];

function statusVariant(status: string): "success" | "info" | "neutral" {
  if (status === "Scheduled") return "success";
  if (status === "Qualified") return "info";
  return "neutral";
}

export function DashboardPreviewSection({ dict }: { dict: LanguageDictionary }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {dict.marketing.dashboardPreview.title}
        </h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.dashboardPreview.subtitle}</p>
      </div>

      <Card className="mx-auto mt-12 max-w-4xl overflow-hidden !p-0">
        <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          </div>
          <span className="rounded-md bg-white px-3 py-1 text-xs text-slate-500 shadow-sm dark:bg-slate-950 dark:text-slate-400">
            app.aisalesassistant.com/dashboard
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            {dict.marketing.dashboardPreview.liveLabel}
          </span>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PREVIEW_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <stat.icon className="h-4 w-4 text-emerald-500" />
                <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-50">{stat.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {PREVIEW_LEADS.map((lead) => (
              <div key={lead.name} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{lead.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{lead.company}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {lead.score >= 80 ? (
                    <HotLeadBadge label={String(lead.score)} />
                  ) : (
                    <Badge variant="neutral">{lead.score}</Badge>
                  )}
                  <Badge variant={statusVariant(lead.status)}>{lead.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
