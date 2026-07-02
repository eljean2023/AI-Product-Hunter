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
  value: number;
  icon: LucideIcon;
  accent?: boolean;
}) {
  return (
    <Card className="flex items-center gap-4">
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
          accent
            ? "border-blue-600/30 bg-blue-600/10"
            : "border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40",
        )}
      >
        <Icon className={cn("h-5 w-5", accent ? "text-blue-500" : "text-slate-500 dark:text-slate-400")} />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-900 dark:text-slate-50">{value.toLocaleString()}</p>
      </div>
    </Card>
  );
}
