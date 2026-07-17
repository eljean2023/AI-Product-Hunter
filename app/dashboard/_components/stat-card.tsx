import type { LucideIcon } from "lucide-react";
import { Card } from "../../../components/ui/card";
import { cn } from "../../../lib/cn";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
  trend,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: boolean;
  /** Optional trend line under the value, e.g. "+14 today" or "-3 vs last week". */
  trend?: { direction: "up" | "down" | "flat"; label: string };
}) {
  return (
    <Card className="relative overflow-hidden">
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[3px]",
          accent ? "bg-gradient-to-r from-amber-500 to-orange-600" : "bg-stone-200 dark:bg-stone-800",
        )}
      />
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
            accent
              ? "border-orange-500/30 bg-orange-500/10"
              : "border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-800/40",
          )}
        >
          <Icon className={cn("h-5 w-5", accent ? "text-orange-600 dark:text-orange-400" : "text-stone-500 dark:text-stone-400")} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {typeof value === "number" ? value.toLocaleString() : value}
          </p>
          {trend && (
            <p
              className={cn(
                "mt-0.5 text-xs font-medium",
                trend.direction === "up" && "text-emerald-600 dark:text-emerald-400",
                trend.direction === "down" && "text-red-600 dark:text-red-400",
                trend.direction === "flat" && "text-stone-500",
              )}
            >
              {trend.direction === "up" ? "▲" : trend.direction === "down" ? "▼" : "–"} {trend.label}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

export function MiniStatRow({ items }: { items: { label: string; value: number | string }[] }) {
  return (
    <Card className="flex flex-wrap gap-x-6 gap-y-2 py-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-baseline gap-1.5">
          <span className="text-xs text-stone-500 dark:text-stone-400">{item.label}</span>
          <span className="font-mono text-sm font-semibold tabular-nums text-stone-900 dark:text-stone-100">
            {typeof item.value === "number" ? item.value.toLocaleString() : item.value}
          </span>
        </div>
      ))}
    </Card>
  );
}
