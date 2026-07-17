"use client";

import { Area, Bar, CartesianGrid, ComposedChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../../components/ui/card";
import { EmptyChartState } from "./empty-chart-state";
import type { ProductVolumeForecastPoint } from "../../../lib/products/analytics-queries";

const CHART_ACCENT = "#10b981";
const CHART_PRIMARY = "#0ea5e9";

export function ProductVolumeForecastChart({
  data,
  title,
  newProductsLabel,
  cumulativeLabel,
  emptyLabel,
}: {
  data: ProductVolumeForecastPoint[];
  title: string;
  newProductsLabel: string;
  cumulativeLabel: string;
  emptyLabel: string;
}) {
  const hasData = data.some((point) => point.newProducts > 0 || point.cumulativeProducts > 0);

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      {hasData ? (
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={data} margin={{ left: -20, right: 8, top: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="cumulativeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_ACCENT} stopOpacity={0.3} />
                <stop offset="100%" stopColor={CHART_ACCENT} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="month"
              tickFormatter={(value: string) => value.slice(5)}
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "var(--chart-grid)" }}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={32}
            />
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
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="newProducts" name={newProductsLabel} fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Area
              type="monotone"
              dataKey="cumulativeProducts"
              name={cumulativeLabel}
              stroke={CHART_ACCENT}
              strokeWidth={2}
              fill="url(#cumulativeFill)"
              dot={{ r: 3, fill: CHART_ACCENT, stroke: "var(--chart-tooltip-bg)", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: CHART_ACCENT, stroke: "var(--chart-tooltip-bg)", strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        <EmptyChartState label={emptyLabel} />
      )}
    </Card>
  );
}
