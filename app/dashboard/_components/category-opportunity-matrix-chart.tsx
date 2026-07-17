"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../../../components/ui/card";
import { EmptyChartState } from "./empty-chart-state";
import { intensityColor } from "../../../lib/charts/intensity-color";

export interface CategoryOpportunityDatum {
  category: string;
  opportunityValue: number;
}

export function CategoryOpportunityMatrixChart({
  data,
  title,
  opportunityValueLabel,
  emptyLabel,
}: {
  data: CategoryOpportunityDatum[];
  title: string;
  opportunityValueLabel: string;
  emptyLabel: string;
}) {
  const hasData = data.some((point) => point.opportunityValue > 0);
  const max = Math.max(0, ...data.map((point) => point.opportunityValue));

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-stone-800 dark:text-stone-200">{title}</h3>
      {hasData ? (
        <ResponsiveContainer width="100%" height={Math.max(180, data.length * 44)}>
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 0 }}>
            <CartesianGrid horizontal={false} stroke="var(--chart-grid)" />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "var(--chart-grid)" }}
            />
            <YAxis
              type="category"
              dataKey="category"
              tick={{ fill: "var(--chart-tick)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={110}
            />
            <Tooltip
              cursor={{ fill: "rgba(234, 88, 12, 0.06)" }}
              formatter={(value) => [value, opportunityValueLabel]}
              contentStyle={{
                background: "var(--chart-tooltip-bg)",
                border: "1px solid var(--chart-tooltip-border)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "var(--chart-tooltip-label)" }}
              itemStyle={{ color: "#ea580c" }}
            />
            <Bar dataKey="opportunityValue" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {data.map((point) => (
                <Cell key={point.category} fill={intensityColor(point.opportunityValue, max)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyChartState label={emptyLabel} />
      )}
    </Card>
  );
}
