"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../../components/ui/card";
import { EmptyChartState } from "./empty-chart-state";
import type { LeadsByDayPoint } from "../../../lib/leads/queries";

const EMERALD = "#34d399";

export function LeadsByDayChart({
  data,
  title,
  emptyLabel,
}: {
  data: LeadsByDayPoint[];
  title: string;
  emptyLabel: string;
}) {
  const hasData = data.some((point) => point.count > 0);

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-200">{title}</h3>
      {hasData ? (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ left: -20, right: 8, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#1e293b" />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => value.slice(5)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "#1e293b" }}
              interval={Math.ceil(data.length / 7)}
            />
            <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={false} width={28} />
            <Tooltip
              cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
              contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#cbd5e1" }}
              itemStyle={{ color: EMERALD }}
            />
            <Bar dataKey="count" fill={EMERALD} radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyChartState label={emptyLabel} />
      )}
    </Card>
  );
}
