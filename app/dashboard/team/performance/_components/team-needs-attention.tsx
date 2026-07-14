import Link from "next/link";
import { AlertTriangle, Flame, UserX } from "lucide-react";
import { Card } from "../../../../../components/ui/card";
import { formatInTimeZone } from "../../../../../lib/datetime/timezone";
import type { AttentionLeadItem } from "../../../../../lib/leads/queries";
import type { LanguageDictionary, Locale } from "../../../../../utils/languages";

function LeadList({
  items,
  emptyLabel,
  locale,
  timeZone,
  viewLabel,
  showFollowUpDate,
}: {
  items: AttentionLeadItem[];
  emptyLabel: string;
  locale: Locale;
  timeZone: string;
  viewLabel: string;
  showFollowUpDate: boolean;
}) {
  if (items.length === 0) {
    return <p className="py-3 text-sm text-slate-400 dark:text-slate-600">{emptyLabel}</p>;
  }
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-900">
      {items.map((lead) => (
        <li key={lead.id} className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{lead.name}</p>
            {showFollowUpDate && lead.followUpAt && (
              <p className="text-xs text-slate-500 dark:text-slate-500">
                {formatInTimeZone(lead.followUpAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" })}
                {lead.assignedToName ? ` · ${lead.assignedToName}` : ""}
              </p>
            )}
            {!showFollowUpDate && (
              <p className="text-xs text-slate-500 dark:text-slate-500">{lead.assignedToName ?? "—"}</p>
            )}
          </div>
          <Link
            href={`/dashboard/leads/${lead.id}`}
            className="shrink-0 text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            {viewLabel}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function TeamNeedsAttention({
  overdueFollowUps,
  unassignedHotLeads,
  noActivityMembers,
  dict,
  locale,
  timeZone,
}: {
  overdueFollowUps: AttentionLeadItem[];
  unassignedHotLeads: AttentionLeadItem[];
  noActivityMembers: string[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          {dict.teamPerformance.attentionOverdueTitle}
        </h3>
        <LeadList
          items={overdueFollowUps}
          emptyLabel={dict.teamPerformance.attentionOverdueEmptyState}
          locale={locale}
          timeZone={timeZone}
          viewLabel={dict.teamPerformance.viewLeadLink}
          showFollowUpDate
        />
      </Card>

      <Card>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          <Flame className="h-4 w-4 text-orange-500" />
          {dict.teamPerformance.attentionUnassignedHotTitle}
        </h3>
        <LeadList
          items={unassignedHotLeads}
          emptyLabel={dict.teamPerformance.attentionUnassignedHotEmptyState}
          locale={locale}
          timeZone={timeZone}
          viewLabel={dict.teamPerformance.viewLeadLink}
          showFollowUpDate={false}
        />
      </Card>

      <Card>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          <UserX className="h-4 w-4 text-slate-400" />
          {dict.teamPerformance.overviewNoActivityToday}
        </h3>
        {noActivityMembers.length === 0 ? (
          <p className="py-3 text-sm text-slate-400 dark:text-slate-600">{dict.teamPerformance.attentionNoActivityEmptyState}</p>
        ) : (
          <ul className="space-y-2">
            {noActivityMembers.map((name) => (
              <li key={name} className="text-sm text-slate-700 dark:text-slate-300">
                {name}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
