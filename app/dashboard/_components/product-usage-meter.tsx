import { cn } from "../../../lib/cn";
import type { ProductUsage } from "../../../lib/products/queries";

// Shared so Billing and Overview render identical copy/thresholds instead of two
// hand-rolled counters drifting apart.
export function ProductUsageMeter({ usage }: { usage: ProductUsage }) {
  if (usage.limit === null) {
    return <p className="text-xs font-medium text-slate-500">{usage.count.toLocaleString()} products — unlimited on your plan</p>;
  }

  const percent = Math.min(100, Math.round((usage.count / usage.limit) * 100));

  return (
    <div>
      <p className={cn("text-xs font-medium", usage.isAtLimit ? "text-red-600 dark:text-red-400" : "text-slate-500")}>
        {usage.count} / {usage.limit} Products Used
      </p>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={cn("h-full rounded-full", usage.isAtLimit ? "bg-red-500" : "bg-emerald-500")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
