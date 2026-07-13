import { cn } from "../../../../lib/cn";
import type { TeamSeatUsage } from "../../../../lib/subscriptions/team";
import type { LanguageDictionary } from "../../../../utils/languages";

// Modeled directly on LeadUsageMeter (app/dashboard/_components/lead-usage-meter.tsx) so
// Billing and Team render usage counters with the same shape/thresholds.
export function TeamUsageMeter({ dict, usage }: { dict: LanguageDictionary; usage: TeamSeatUsage }) {
  const count = usage.used + usage.invited;

  if (usage.limit === null) {
    return (
      <p className="text-xs font-medium text-slate-500">
        {dict.teamSettings.usageUnlimited.replace("{count}", String(count))}
      </p>
    );
  }

  const percent = Math.min(100, Math.round((count / usage.limit) * 100));

  return (
    <div>
      <p className={cn("text-xs font-medium", usage.atLimit ? "text-red-600 dark:text-red-400" : "text-slate-500")}>
        {dict.teamSettings.usageLabel.replace("{count}", String(count)).replace("{limit}", String(usage.limit))}
      </p>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className={cn("h-full rounded-full", usage.atLimit ? "bg-red-500" : "bg-emerald-500")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
