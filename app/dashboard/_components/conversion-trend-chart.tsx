"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../../components/ui/card";
import { EmptyChartState } from "./empty-chart-state";
import type { ConversionTrendPoint } from "../../../lib/leads/queries";

const EMERALD = "#34d399";

export function ConversionTrendChart({
  data,
  title,
  emptyLabel,
}: {
  data: ConversionTrendPoint[];
  title: string;
  emptyLabel: string;
}) {
  const hasData = data.some((point) => point.totalLeads > 0);

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-200">{title}</h3>
      {hasData ? (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ left: -20, right: 8, top: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="conversionFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={EMERALD} stopOpacity={0.25} />
                <stop offset="100%" stopColor={EMERALD} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#1e293b" />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => value.slice(5)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#1e293b" }}
              interval={Math.ceil(data.length / 7)}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fill: "#64748b", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              cursor={{ stroke: "#334155", strokeWidth: 1 }}
              formatter={(value) => [`${value}%`, ""]}
              contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#cbd5e1" }}
              itemStyle={{ color: EMERALD }}
            />
            <Area
              type="monotone"
              dataKey="conversionRate"
              stroke={EMERALD}
              strokeWidth={2}
              fill="url(#conversionFill)"
              dot={{ r: 3, fill: EMERALD, stroke: "#0f172a", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: EMERALD, stroke: "#0f172a", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <EmptyChartState label={emptyLabel} />
      )}
    </Card>
  );
}
