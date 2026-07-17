"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flame,
  Gauge,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { HighOpportunityBadge } from "../../../components/ui/high-opportunity-badge";
import { StatCard } from "../../dashboard/_components/stat-card";

const CHART_ACCENT = "#10b981";

// Labels/icons mirror the real Overview page's StatCard row exactly (app/dashboard/page.tsx)
// so this "live look" doesn't show prospects a dashboard that looks different from the one
// they actually get after signing up.
const PREVIEW_STATS = [
  { icon: Users, label: "Total Leads", value: 128, accent: false },
  { icon: Flame, label: "Hot Leads", value: 34, accent: true },
  { icon: Gauge, label: "Average Lead Score", value: 76, accent: false },
  { icon: Sparkles, label: "New Leads Today", value: 9, accent: false },
];

const PREVIEW_LEADS = [
  { name: "Sarah Whitfield", company: "Brightsmile Dental Group", score: 92, status: "Scheduled" },
  { name: "Marcus Chen", company: "Chen Realty Partners", score: 78, status: "Qualified" },
  { name: "James Okafor", company: "Okafor Holdings", score: 95, status: "Scheduled" },
  { name: "Isabella Ortiz", company: "Ortiz Consulting", score: 45, status: "Pending" },
];

const LEAD_INSIGHT = {
  name: "James Okafor",
  company: "Okafor Holdings",
  score: 95,
  confidence: 91,
  intent: "Ready to Buy",
  action: "Call within 15 minutes",
  analysis: "Mentioned budget approval and a Q3 timeline — high urgency, low price sensitivity.",
};

const ANALYTICS_STATS = [
  { icon: Clock3, label: "Avg Response Time", value: "48s", accent: true },
  { icon: TrendingUp, label: "Conversion Rate", value: "34%", accent: false },
  { icon: Zap, label: "Active Automations", value: 12, accent: false },
];

const ANALYTICS_VOLUME = [
  { day: "Mon", leads: 12 },
  { day: "Tue", leads: 18 },
  { day: "Wed", leads: 15 },
  { day: "Thu", leads: 22 },
  { day: "Fri", leads: 19 },
  { day: "Sat", leads: 27 },
  { day: "Sun", leads: 24 },
];

function statusVariant(status: string): "success" | "info" | "neutral" {
  if (status === "Scheduled") return "success";
  if (status === "Qualified") return "info";
  return "neutral";
}

const SLIDES = [
  { path: "app.aisalesassistant.com/dashboard", label: "Overview" },
  { path: "app.aisalesassistant.com/dashboard/leads/042", label: "Lead Insight" },
  { path: "app.aisalesassistant.com/dashboard/analytics", label: "Analytics" },
];

const AUTOPLAY_MS = 5000;

export function DashboardPreviewSection({ dict }: { dict: LanguageDictionary }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [paused]);

  function goTo(index: number) {
    setActive((index + SLIDES.length) % SLIDES.length);
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-[3.75rem]">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {dict.marketing.dashboardPreview.title}
        </h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{dict.marketing.dashboardPreview.subtitle}</p>
      </div>

      <div
        className="group relative mx-auto mt-12 max-w-4xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <Card className="overflow-hidden !p-0">
          <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <span className="truncate rounded-md bg-white px-3 py-1 text-xs text-slate-500 shadow-sm dark:bg-slate-950 dark:text-slate-400">
              {SLIDES[active].path}
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              {dict.marketing.dashboardPreview.liveLabel}
            </span>
          </div>

          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${active * 100}%)` }}
            >
              <div className="w-full shrink-0 p-6">
                <OverviewSlide />
              </div>
              <div className="w-full shrink-0 p-6">
                <LeadInsightSlide />
              </div>
              <div className="w-full shrink-0 p-6">
                <AnalyticsSlide />
              </div>
            </div>
          </div>
        </Card>

        <button
          type="button"
          onClick={() => goTo(active - 1)}
          aria-label="Previous slide"
          className="absolute left-0 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 opacity-0 shadow-md transition-opacity group-hover:opacity-100 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          aria-label="Next slide"
          className="absolute right-0 top-1/2 flex h-9 w-9 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 opacity-0 shadow-md transition-opacity group-hover:opacity-100 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="mt-5 flex items-center justify-center gap-2">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.label}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Show ${slide.label} slide`}
              aria-current={index === active}
              className={`h-1.5 rounded-full transition-all ${
                index === active ? "w-6 bg-emerald-500" : "w-1.5 bg-slate-300 dark:bg-slate-700"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function OverviewSlide() {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PREVIEW_STATS.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} accent={stat.accent} />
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
                <HighOpportunityBadge label={String(lead.score)} />
              ) : (
                <Badge variant="neutral">{lead.score}</Badge>
              )}
              <Badge variant={statusVariant(lead.status)}>{lead.status}</Badge>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function LeadInsightSlide() {
  return (
    <div className="mx-auto max-w-md">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{LEAD_INSIGHT.name}</p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{LEAD_INSIGHT.company}</p>
        </div>
        <HighOpportunityBadge label={String(LEAD_INSIGHT.score)} />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-800">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Lead Score</p>
          <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">{LEAD_INSIGHT.score}</p>
        </div>
        <Badge variant="warning">High Intent</Badge>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <Target className="h-3.5 w-3.5 text-sky-500" />
        <Badge variant="info">{LEAD_INSIGHT.intent}</Badge>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-slate-500">Confidence</p>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{LEAD_INSIGHT.confidence}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${LEAD_INSIGHT.confidence}%` }} />
        </div>
      </div>

      <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
        <p className="text-xs uppercase tracking-wide text-slate-500">Recommended Action</p>
        <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{LEAD_INSIGHT.action}</p>
      </div>

      <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
        {LEAD_INSIGHT.analysis}
      </p>
    </div>
  );
}

function AnalyticsSlide() {
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {ANALYTICS_STATS.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} accent={stat.accent} />
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">New Leads This Week</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={ANALYTICS_VOLUME} margin={{ left: -20, right: 8, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="day"
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "var(--chart-grid)" }}
            />
            <YAxis allowDecimals={false} tick={{ fill: "var(--chart-tick)", fontSize: 11 }} tickLine={false} axisLine={false} width={28} />
            <Tooltip
              cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
              contentStyle={{
                background: "var(--chart-tooltip-bg)",
                border: "1px solid var(--chart-tooltip-border)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--chart-tooltip-label)" }}
            />
            <Bar dataKey="leads" name="New Leads" fill={CHART_ACCENT} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
