import { GroupedActivityAccordion } from "./grouped-activity-accordion";
import { formatInTimeZone } from "../../../lib/datetime/timezone";
import type { RecentActivityItem } from "../../../lib/products/queries";
import type { Locale } from "../../../utils/languages";

// Admin/Super Admin dashboard's Recent Activity — same RecentActivityItem feed as
// RecentActivityTable, just grouped by team member and collapsed into an accordion (via the
// shared GroupedActivityAccordion, also used by TeamActivityTimeline) so a company with a lot
// of activity doesn't turn the section into one long, hard-to-scan table. Entries with no user
// (system-generated, e.g. public lead intake) are bucketed under systemLabel rather than dropped.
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
  return (
    <GroupedActivityAccordion
      items={items}
      title={title}
      emptyLabel={emptyLabel}
      countLabel={countLabel}
      systemLabel={systemLabel}
      getKey={(item) => item.id}
      renderItem={(item) => (
        <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2 text-sm">
          <span className="text-slate-800 dark:text-slate-200">{item.message}</span>
          <span className="whitespace-nowrap text-xs text-slate-500">
            {formatInTimeZone(item.createdAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
          </span>
        </li>
      )}
    />
  );
}
