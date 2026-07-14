import type { LucideIcon } from "lucide-react";
import { Card } from "../../../components/ui/card";
import { cn } from "../../../lib/cn";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <Card className="flex items-center gap-4">
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
          accent
            ? "border-emerald-500/30 bg-emerald-500/10"
            : "border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40",
        )}
      >
        <Icon className={cn("h-5 w-5", accent ? "text-emerald-500" : "text-slate-500 dark:text-slate-400")} />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
      </div>
    </Card>
  );
}

export function MiniStatRow({ items }: { items: { label: string; value: number | string }[] }) {
  return (
    <Card className="flex flex-wrap gap-x-6 gap-y-2 py-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-baseline gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {typeof item.value === "number" ? item.value.toLocaleString() : item.value}
          </span>
        </div>
      ))}
    </Card>
  );
}
