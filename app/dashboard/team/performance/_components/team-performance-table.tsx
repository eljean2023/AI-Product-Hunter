import Link from "next/link";
import { Card } from "../../../../../components/ui/card";
import { formatInTimeZone } from "../../../../../lib/datetime/timezone";
import type { TeamPerformanceMemberRow } from "../../../../../lib/leads/queries";
import type { LanguageDictionary, Locale } from "../../../../../utils/languages";

export type TeamPerformanceTableRow = TeamPerformanceMemberRow & { activeToday: boolean };

export function TeamPerformanceTable({
  rows,
  dict,
  locale,
  timeZone,
}: {
  rows: TeamPerformanceTableRow[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.teamPerformance.tableTitle}</h3>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{dict.teamPerformance.tableEmptyState}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-500">
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableMember}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableAssignedLeads}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableHot}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableNegotiating}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableWon}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableLost}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableFollowUpsDue}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableNotesAdded}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableStatusChanges}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableLastActivity}</th>
                <th className="py-2 pr-4 font-medium">{dict.teamPerformance.tableLastLogin}</th>
                <th className="py-2 pr-0 font-medium">{dict.teamPerformance.tableConversionRate}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.teamMemberId} className="border-b border-slate-100 last:border-0 dark:border-slate-900">
                  <td className="py-2 pr-4 text-slate-800 dark:text-slate-200">
                    <Link href={`/dashboard/team/${row.teamMemberId}`} className="inline-flex items-center gap-1.5 font-medium hover:underline">
                      <span
                        className={
                          row.activeToday
                            ? "h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                            : "h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700"
                        }
                        title={row.activeToday ? dict.teamPerformance.overviewActiveToday : dict.teamPerformance.overviewNoActivityToday}
                      />
                      {row.name}
                    </Link>
                  </td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.assignedLeads}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.hotLeads}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.negotiating}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.won}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.lost}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.followUpsDue}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.notesAdded}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{row.statusChanges}</td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">
                    {row.lastActivityAt
                      ? formatInTimeZone(row.lastActivityAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })
                      : dict.teamPerformance.never}
                  </td>
                  <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">
                    {row.lastLoginAt
                      ? formatInTimeZone(row.lastLoginAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })
                      : dict.teamPerformance.never}
                  </td>
                  <td className="py-2 pr-0 text-slate-600 dark:text-slate-400">{row.conversionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
