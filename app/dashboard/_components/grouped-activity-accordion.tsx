import { Fragment, type ReactNode } from "react";
import { Card } from "../../../components/ui/card";
import { AccordionItem } from "../../../components/ui/accordion";

interface NamedActivityItem {
  userName: string | null;
}

// Shared by GroupedRecentActivity (dashboard overview) and TeamActivityTimeline (team
// performance) — both group the same kind of feed (activity log rows with a possibly-null
// userName) by team member, so the grouping step lives in one place instead of two.
export function groupActivityByMember<T extends NamedActivityItem>(items: T[], systemLabel: string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = item.userName ?? systemLabel;
    const bucket = groups.get(key);
    if (bucket) bucket.push(item);
    else groups.set(key, [item]);
  }
  return Array.from(groups.entries());
}

// Card + per-member accordion shell reused by both activity feeds — each caller supplies its
// own row markup via renderItem (a flat message row for Recent Activity, a richer row with
// activity-type label and lead link for the Team Performance timeline) so the two feeds can
// look different per-row while sharing grouping, collapse state, and empty-state handling.
export function GroupedActivityAccordion<T extends NamedActivityItem>({
  items,
  title,
  emptyLabel,
  countLabel,
  systemLabel,
  getKey,
  renderItem,
}: {
  items: T[];
  title: string;
  emptyLabel: string;
  countLabel: string;
  systemLabel: string;
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
}) {
  if (items.length === 0) {
    return (
      <Card>
        <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{emptyLabel}</p>
      </Card>
    );
  }

  // Items already arrive ordered by createdAt desc, so the first item seen for a given name is
  // that member's most recent activity — grouping via Map preserves insertion order, which
  // naturally sorts the groups most-recently-active-first with no separate sort step needed.
  const groups = groupActivityByMember(items, systemLabel);

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      <div className="space-y-2">
        {groups.map(([name, groupItems]) => (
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
                <Fragment key={getKey(item)}>{renderItem(item)}</Fragment>
              ))}
            </ul>
          </AccordionItem>
        ))}
      </div>
    </Card>
  );
}
