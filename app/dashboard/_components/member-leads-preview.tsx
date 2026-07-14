import Link from "next/link";
import { Card } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Badge } from "../../../components/ui/badge";
import { HotLeadBadge } from "../../../components/ui/hot-lead-badge";
import type { Lead } from "../../../generated/prisma/client";
import type { LanguageDictionary } from "../../../utils/languages";
import { HOT_LEAD_SCORE_THRESHOLD } from "../../../lib/leads/queries";
import { SALES_STATUS_BADGE_VARIANT } from "../../../lib/leads/constants";

type LeadRow = Lead & { assignedTo: { id: string; name: string } | null };

export function MemberLeadsPreview({
  leads,
  dict,
}: {
  leads: LeadRow[];
  dict: LanguageDictionary;
}) {
  const t = dict.dashboardHome.myLeadsPreview;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t.title}</h3>
        <Link href="/dashboard/leads" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">
          {t.viewAllLink}
        </Link>
      </div>

      {leads.length === 0 ? (
        <EmptyState title={dict.leads.member.emptyTitle} description={dict.leads.member.emptyDescription} />
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {leads.map((lead) => (
            <li key={lead.id} className="flex items-center justify-between gap-3 py-2.5">
              <Link href={`/dashboard/leads/${lead.id}`} className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-800 hover:text-emerald-500 dark:text-slate-200 dark:hover:text-emerald-300">
                  {lead.name}
                </span>
                <span className="block truncate text-xs text-slate-500">{lead.companyName ?? "—"}</span>
              </Link>
              <div className="flex shrink-0 items-center gap-2">
                {lead.leadScore >= HOT_LEAD_SCORE_THRESHOLD && <HotLeadBadge label={dict.common.hotLeadLabel} />}
                <Badge variant={SALES_STATUS_BADGE_VARIANT[lead.salesStatus] ?? "neutral"}>
                  {dict.followUp.salesStatusOptions[lead.salesStatus] ?? lead.salesStatus}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
