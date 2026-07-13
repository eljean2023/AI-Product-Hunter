import Link from "next/link";
import { Card } from "../../../../../components/ui/card";
import { formatInTimeZone } from "../../../../../lib/datetime/timezone";
import type { TeamActivityFeedItem } from "../../../../../lib/leads/queries";
import type { ActivityType } from "../../../../../generated/prisma/client";
import type { LanguageDictionary, Locale } from "../../../../../utils/languages";

// Shared between the timeline rows and the Activity Type filter dropdown — keeps the
// display label for each ActivityType in exactly one place. Type-only ActivityType import +
// plain string-literal cases (not the runtime enum object) so this stays safe to import from
// a "use client" component (team-performance-filters.tsx) without pulling the Prisma
// runtime into the browser bundle — same reasoning as lib/leads/constants.ts.
export function activityTypeLabel(type: ActivityType, dict: LanguageDictionary): string {
  switch (type) {
    case "LEAD_ASSIGNED":
      return dict.teamPerformance.activityTypeLeadAssigned;
    case "LEAD_REASSIGNED":
      return dict.teamPerformance.activityTypeLeadReassigned;
    case "NOTE_ADDED":
      return dict.teamPerformance.activityTypeNoteAdded;
    case "SALES_STATUS_CHANGED":
      return dict.teamPerformance.activityTypeSalesStatusChanged;
    case "LEAD_WON":
      return dict.teamPerformance.activityTypeLeadWon;
    case "LEAD_LOST":
      return dict.teamPerformance.activityTypeLeadLost;
    case "FOLLOWUP_SCHEDULED":
      return dict.teamPerformance.activityTypeFollowupScheduled;
    default:
      return type;
  }
}

export function TeamActivityTimeline({
  items,
  dict,
  locale,
  timeZone,
  teamMemberIdByUserId,
}: {
  items: TeamActivityFeedItem[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
  // ActivityLog.userId -> TeamMember.id, so a row's member name can link to the Team Member
  // Detail page (which is keyed by TeamMember.id, not User.id). Includes removed members too,
  // so historical activity stays clickable.
  teamMemberIdByUserId: Record<string, string>;
}) {
  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.teamPerformance.timelineTitle}</h3>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{dict.teamPerformance.timelineEmptyState}</p>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item) => {
            const teamMemberId = item.userId ? teamMemberIdByUserId[item.userId] : undefined;
            return (
              <li key={item.id} className="py-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
                  <span className="whitespace-nowrap text-slate-500">
                    {formatInTimeZone(item.createdAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                  {teamMemberId ? (
                    <Link
                      href={`/dashboard/team/${teamMemberId}`}
                      className="font-medium text-slate-900 hover:underline dark:text-slate-100"
                    >
                      {item.userName ?? "—"}
                    </Link>
                  ) : (
                    <span className="font-medium text-slate-900 dark:text-slate-100">{item.userName ?? "—"}</span>
                  )}
                  <span className="text-slate-500">{activityTypeLabel(item.type, dict)}</span>
                  {item.leadName && (
                    <>
                      <span className="text-slate-400">·</span>
                      {item.leadId ? (
                        <Link href={`/dashboard/leads/${item.leadId}`} className="text-emerald-600 hover:underline dark:text-emerald-400">
                          {item.leadName}
                        </Link>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-400">{item.leadName}</span>
                      )}
                    </>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.message}</p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
