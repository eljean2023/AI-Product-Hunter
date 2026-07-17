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
  Package,
  Zap,
} from "lucide-react";
import type { LanguageDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { HighOpportunityBadge } from "../../../components/ui/high-opportunity-badge";
import { OpportunityGauge } from "../../../components/products/opportunity-gauge";
import { StatCard } from "../../dashboard/_components/stat-card";

const CHART_ACCENT = "#ea580c";

// Labels/icons mirror the real Overview page's Market Snapshot row exactly (app/dashboard/page.tsx)
// so this "live look" doesn't show prospects a dashboard that looks different from the one
// they actually get after signing up.
const PREVIEW_STATS = [
  { icon: Package, label: "Products Tracked", value: 128, accent: false },
  { icon: Flame, label: "High Opportunity", value: 34, accent: true },
  { icon: Gauge, label: "Average Opportunity Score", value: 76, accent: false },
  { icon: Sparkles, label: "New Discoveries Today", value: 9, accent: false },
];

const PREVIEW_PRODUCTS = [
  { name: "Insulated Steel Tumbler 20oz", category: "Home & Kitchen", score: 92, status: "Scheduled" },
  { name: "Foldable Laptop Stand", category: "Office & Electronics", score: 78, status: "Qualified" },
  { name: "Resistance Band Set (5-pc)", category: "Sports & Fitness", score: 95, status: "Scheduled" },
  { name: "Ceramic Plant Pot, Small", category: "Home & Garden", score: 45, status: "Pending" },
];

const PRODUCT_INSIGHT = {
  name: "Resistance Band Set (5-pc)",
  category: "Sports & Fitness",
  score: 95,
  confidence: 91,
  demand: "High Demand",
  action: "List within the week — competition is still low",
  analysis: "Low competitor count with strong margin at current supplier cost — a rare combination this month.",
};

const ANALYTICS_STATS = [
  { icon: Clock3, label: "Avg Analysis Time", value: "48s", accent: true },
  { icon: TrendingUp, label: "Validation Rate", value: "34%", accent: false },
  { icon: Zap, label: "Active Watchlists", value: 12, accent: false },
];

const ANALYTICS_VOLUME = [
  { day: "Mon", products: 12 },
  { day: "Tue", products: 18 },
  { day: "Wed", products: 15 },
  { day: "Thu", products: 22 },
  { day: "Fri", products: 19 },
  { day: "Sat", products: 27 },
  { day: "Sun", products: 24 },
];

function statusVariant(status: string): "success" | "info" | "neutral" {
  if (status === "Scheduled") return "success";
  if (status === "Qualified") return "info";
  return "neutral";
}

const SLIDES = [
  { path: "app.aiproducthunter.com/dashboard", label: "Overview" },
  { path: "app.aiproducthunter.com/dashboard/products/042", label: "Product Insight" },
  { path: "app.aiproducthunter.com/dashboard/analytics", label: "Analytics" },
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
        <h2 className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-50">
          {dict.marketing.dashboardPreview.title}
        </h2>
        <p className="mt-3 text-stone-600 dark:text-stone-400">{dict.marketing.dashboardPreview.subtitle}</p>
      </div>

      <div
        className="group relative mx-auto mt-12 max-w-4xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <Card className="overflow-hidden !p-0">
          <div className="flex items-center gap-3 border-b border-stone-200 bg-stone-50 px-4 py-3 dark:border-stone-800 dark:bg-stone-900/60">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <span className="truncate rounded-md bg-white px-3 py-1 text-xs text-stone-500 shadow-sm dark:bg-stone-950 dark:text-stone-400">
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
                <ProductInsightSlide />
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
          className="absolute left-0 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 opacity-0 shadow-md transition-opacity group-hover:opacity-100 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          aria-label="Next slide"
          className="absolute right-0 top-1/2 flex h-9 w-9 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 opacity-0 shadow-md transition-opacity group-hover:opacity-100 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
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
                index === active ? "w-6 bg-orange-500" : "w-1.5 bg-stone-300 dark:bg-stone-700"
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

      <div className="mt-4 divide-y divide-stone-200 rounded-xl border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
        {PREVIEW_PRODUCTS.map((product) => (
          <div key={product.name} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-stone-900 dark:text-stone-100">{product.name}</p>
              <p className="truncate text-xs text-stone-500 dark:text-stone-400">{product.category}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {product.score >= 80 ? (
                <HighOpportunityBadge label={String(product.score)} />
              ) : (
                <Badge variant="neutral">{product.score}</Badge>
              )}
              <Badge variant={statusVariant(product.status)}>{product.status}</Badge>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function ProductInsightSlide() {
  return (
    <div className="mx-auto max-w-md">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">{PRODUCT_INSIGHT.name}</p>
          <p className="truncate text-xs text-stone-500 dark:text-stone-400">{PRODUCT_INSIGHT.category}</p>
        </div>
        <HighOpportunityBadge label={String(PRODUCT_INSIGHT.score)} />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3 dark:border-stone-800">
        <OpportunityGauge score={PRODUCT_INSIGHT.score} label="Opportunity Score" size={56} />
        <Badge variant="opportunity">High Demand</Badge>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <Target className="h-3.5 w-3.5 text-sky-500" />
        <Badge variant="info">{PRODUCT_INSIGHT.demand}</Badge>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-stone-500">Confidence</p>
          <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">{PRODUCT_INSIGHT.confidence}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-600"
            style={{ width: `${PRODUCT_INSIGHT.confidence}%` }}
          />
        </div>
      </div>

      <div className="mt-4 border-t border-stone-200 pt-3 dark:border-stone-800">
        <p className="text-xs uppercase tracking-wide text-stone-500">Product Recommendation</p>
        <p className="mt-1 text-sm font-medium text-stone-900 dark:text-stone-100">{PRODUCT_INSIGHT.action}</p>
      </div>

      <p className="mt-3 border-t border-stone-200 pt-3 text-xs text-stone-600 dark:border-stone-800 dark:text-stone-400">
        {PRODUCT_INSIGHT.analysis}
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

      <div className="mt-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-500">New Discoveries This Week</p>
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
              cursor={{ fill: "rgba(234, 88, 12, 0.06)" }}
              contentStyle={{
                background: "var(--chart-tooltip-bg)",
                border: "1px solid var(--chart-tooltip-border)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--chart-tooltip-label)" }}
            />
            <Bar dataKey="products" name="New Products" fill={CHART_ACCENT} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
