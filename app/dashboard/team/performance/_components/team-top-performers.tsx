import { Trophy } from "lucide-react";
import { Card } from "../../../../../components/ui/card";
import type { LanguageDictionary } from "../../../../../utils/languages";

export interface TopPerformerRow {
  userId: string;
  name: string;
  weeklyActivityCount: number;
}

export function TeamTopPerformers({ rows, dict }: { rows: TopPerformerRow[]; dict: LanguageDictionary }) {
  const ranked = rows
    .filter((row) => row.weeklyActivityCount > 0)
    .sort((a, b) => b.weeklyActivityCount - a.weeklyActivityCount)
    .slice(0, 3);

  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
        <Trophy className="h-4 w-4 text-amber-500" />
        {dict.teamPerformance.topPerformersTitle}
      </h3>
      {ranked.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-400 dark:text-slate-600">{dict.teamPerformance.topPerformersEmptyState}</p>
      ) : (
        <ol className="space-y-2">
          {ranked.map((row, index) => (
            <li key={row.userId} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/60">
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {index + 1}
                </span>
                {row.name}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">{row.weeklyActivityCount}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
