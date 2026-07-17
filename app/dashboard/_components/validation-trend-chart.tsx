"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../../components/ui/card";
import { EmptyChartState } from "./empty-chart-state";
import type { ValidationTrendPoint } from "../../../lib/products/queries";

const CHART_PRIMARY = "#ea580c";

export function ValidationTrendChart({
  data,
  title,
  emptyLabel,
}: {
  data: ValidationTrendPoint[];
  title: string;
  emptyLabel: string;
}) {
  const hasData = data.some((point) => point.totalProducts > 0);

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-stone-800 dark:text-stone-200">{title}</h3>
      {hasData ? (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ left: -20, right: 8, top: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="validationFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_PRIMARY} stopOpacity={0.25} />
                <stop offset="100%" stopColor={CHART_PRIMARY} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => value.slice(5)}
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "var(--chart-grid)" }}
              interval={Math.ceil(data.length / 7)}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              cursor={{ stroke: "var(--chart-grid)", strokeWidth: 1 }}
              formatter={(value) => [`${value}%`, ""]}
              contentStyle={{
                background: "var(--chart-tooltip-bg)",
                border: "1px solid var(--chart-tooltip-border)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--chart-tooltip-label)" }}
              itemStyle={{ color: CHART_PRIMARY }}
            />
            <Area
              type="monotone"
              dataKey="validationRate"
              stroke={CHART_PRIMARY}
              strokeWidth={2}
              fill="url(#validationFill)"
              dot={{ r: 3, fill: CHART_PRIMARY, stroke: "var(--chart-tooltip-bg)", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: CHART_PRIMARY, stroke: "var(--chart-tooltip-bg)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <EmptyChartState label={emptyLabel} />
      )}
    </Card>
  );
}
