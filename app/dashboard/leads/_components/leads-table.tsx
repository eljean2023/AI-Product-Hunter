import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Users } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { EmptyState } from "../../../../components/ui/empty-state";
import { Badge } from "../../../../components/ui/badge";
import { HotLeadBadge } from "../../../../components/ui/hot-lead-badge";
import { DeleteLeadRowButton } from "./delete-lead-row-button";
import { buildLeadsHref } from "../../../../lib/leads/url";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import type { Lead } from "../../../../generated/prisma/client";
import type { LanguageDictionary, Locale } from "../../../../utils/languages";
import { HOT_LEAD_SCORE_THRESHOLD, type LeadSortField, type SortDirection } from "../../../../lib/leads/queries";
import { SALES_STATUS_BADGE_VARIANT } from "../../../../lib/leads/constants";

const STATUS_VARIANT: Record<string, "neutral" | "success" | "info"> = {
  PENDIENTE: "neutral",
  CALIFICADO: "info",
  CITA_AGENDADA: "success",
};

type LeadRow = Lead & { assignedTo: { id: string; name: string } | null };

export function LeadsTable({
  leads,
  dict,
  locale,
  timeZone,
  sortField,
  sortDirection,
  searchParams,
  basePath = "/dashboard",
  emptyTitle,
  emptyDescription,
  isAdmin = false,
}: {
  leads: LeadRow[];
  dict: LanguageDictionary;
  locale: Locale;
  // Company.timezone — every date column in this table.
  timeZone: string;
  // Undefined means no column-header sort is active — the list is on the default sales-workflow
  // ordering (hottest leadScore first, newest createdAt as tiebreaker), so no header shows as active.
  sortField: LeadSortField | undefined;
  sortDirection: SortDirection;
  searchParams: Record<string, string | undefined>;
  basePath?: string;
  // Lets callers show role-aware empty copy (e.g. a Member's "no assigned leads yet")
  // without this component needing to know about roles itself.
  emptyTitle?: string;
  emptyDescription?: string;
  // Gates the Delete row action — Admin/Super Admin/Demo only, same boundary as the rest of
  // this page. Defaults to false so callers (e.g. the demo-sandbox mock table) opt in explicitly.
  isAdmin?: boolean;
}) {
  const statusLabel: Record<string, string> = {
    PENDIENTE: dict.status.pending,
    CALIFICADO: dict.status.qualified,
    CITA_AGENDADA: dict.status.appointmentScheduled,
  };

  if (leads.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Users}
          title={emptyTitle ?? dict.leads.emptyTitle}
          description={emptyDescription ?? dict.leads.emptyDescription}
        />
      </Card>
    );
  }

  function sortHref(field: LeadSortField): string {
    const nextDirection: SortDirection = sortField === field && sortDirection === "desc" ? "asc" : "desc";
    return buildLeadsHref(searchParams, { sort: field, direction: nextDirection, page: undefined }, `${basePath}/leads`);
  }

  function sortIcon(field: LeadSortField): ReactNode {
    if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 dark:text-slate-600" />;
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-emerald-500" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-emerald-500" />
    );
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[960px] text-left text-sm">
        <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800">
          <tr>
            <SortableHeader label={dict.leads.columns.name} href={sortHref("name")} icon={sortIcon("name")} />
            <th className="px-4 py-3 font-medium">{dict.leads.columns.company}</th>
            <th className="px-4 py-3 font-medium">{dict.leads.columns.email}</th>
            <th className="px-4 py-3 font-medium">{dict.leads.columns.industry}</th>
            <SortableHeader label={dict.leads.columns.score} href={sortHref("leadScore")} icon={sortIcon("leadScore")} />
            <th className="px-4 py-3 font-medium">{dict.leads.columns.status}</th>
            <th className="px-4 py-3 font-medium">{dict.leads.columns.salesStatus}</th>
            <th className="px-4 py-3 font-medium">{dict.leads.columns.nextFollowUp}</th>
            <SortableHeader label={dict.leads.columns.date} href={sortHref("createdAt")} icon={sortIcon("createdAt")} />
            <th className="px-4 py-3 font-medium">{dict.leads.columns.source}</th>
            <th className="px-4 py-3 font-medium">{dict.leads.columns.assignedTo}</th>
            {isAdmin && <th className="px-4 py-3 text-right font-medium">{dict.leads.columns.actions}</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {leads.map((lead) => (
            <tr key={lead.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/60">
              <td className="px-4 py-3">
                <Link
                  href={`${basePath}/leads/${lead.id}`}
                  className="font-medium text-slate-900 hover:text-emerald-500 dark:text-slate-100 dark:hover:text-emerald-300"
                >
                  {lead.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{lead.companyName ?? "—"}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{lead.email}</td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{lead.nicho}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{lead.leadScore}</span>
                  {lead.leadScore >= HOT_LEAD_SCORE_THRESHOLD && <HotLeadBadge label={dict.common.hotLeadLabel} />}
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge variant={STATUS_VARIANT[lead.status] ?? "neutral"}>{statusLabel[lead.status] ?? lead.status}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge variant={SALES_STATUS_BADGE_VARIANT[lead.salesStatus] ?? "neutral"}>
                  {dict.followUp.salesStatusOptions[lead.salesStatus] ?? lead.salesStatus}
                </Badge>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                {lead.followUpAt ? formatInTimeZone(lead.followUpAt, timeZone, locale, { dateStyle: "medium", timeStyle: "short" }) : "—"}
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                {formatInTimeZone(lead.createdAt, timeZone, locale, { dateStyle: "medium" })}
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{lead.source ?? "—"}</td>
              <td className="px-4 py-3">
                {lead.assignedTo ? (
                  <span className="text-slate-800 dark:text-slate-200">{lead.assignedTo.name}</span>
                ) : (
                  <Badge variant="neutral">{dict.leads.columns.unassigned}</Badge>
                )}
              </td>
              {isAdmin && (
                <td className="px-4 py-3 text-right">
                  <DeleteLeadRowButton leadId={lead.id} dict={dict} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function SortableHeader({ label, href, icon }: { label: string; href: string; icon: ReactNode }) {
  return (
    <th className="px-4 py-3 font-medium">
      <Link href={href} className="flex items-center gap-1.5 hover:text-slate-700 dark:hover:text-slate-300">
        {label}
        {icon}
      </Link>
    </th>
  );
}
