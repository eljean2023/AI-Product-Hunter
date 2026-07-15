import { Card } from "../../../components/ui/card";
import { AccordionItem } from "../../../components/ui/accordion";
import { formatInTimeZone } from "../../../lib/datetime/timezone";
import type { RecentActivityItem } from "../../../lib/leads/queries";
import type { Locale } from "../../../utils/languages";

// Admin/Super Admin dashboard's Recent Activity — same RecentActivityItem feed as
// RecentActivityTable, just grouped by team member and collapsed into an accordion so a
// company with a lot of activity doesn't turn the section into one long, hard-to-scan table.
// Entries with no user (system-generated, e.g. public lead intake) are bucketed under
// systemLabel rather than dropped.
export function GroupedRecentActivity({
  items,
  title,
  emptyLabel,
  countLabel,
  systemLabel,
  locale,
  timeZone,
}: {
  items: RecentActivityItem[];
  title: string;
  emptyLabel: string;
  countLabel: string;
  systemLabel: string;
  locale: Locale;
  timeZone: string;
}) {
  if (items.length === 0) {
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{emptyLabel}</p>
      </Card>
    );
  }

  // Items already arrive ordered by createdAt desc (see getRecentActivity), so the first item
  // seen for a given name is that member's most recent activity — grouping via Map preserves
  // insertion order, which naturally sorts the groups most-recently-active-first with no
  // separate sort step needed.
  const groups = new Map<string, RecentActivityItem[]>();
  for (const item of items) {
    const key = item.userName ?? systemLabel;
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      <div className="space-y-2">
        {Array.from(groups.entries()).map(([name, groupItems]) => (
          <AccordionItem
            key={name}
            title={
              <span className="flex items-center gap-2">
                <span className="text-slate-800 dark:text-slate-200">{name}</span>
                <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                  {groupItems.length} {countLabel}
                </span>
              </span>
            }
          >
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {groupItems.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
                  <span className="text-slate-800 dark:text-slate-200">{item.message}</span>
                  <span className="whitespace-nowrap text-xs text-slate-500">
                    {formatInTimeZone(item.createdAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          </AccordionItem>
        ))}
      </div>
    </Card>
  );
}
