import { requireSession } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import {
  getHotLeadsCount,
  getLeadIndustries,
  getLeadsPage,
  getLeadUsage,
  type LeadSortField,
  type SortDirection,
} from "../../../lib/leads/queries";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { LeadStatus, SalesStatus } from "../../../generated/prisma/client";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { DashboardSection } from "../_components/dashboard-section";
import { LeadsFilters } from "./_components/leads-filters";
import { LeadsTable } from "./_components/leads-table";
import { Pagination } from "./_components/pagination";
import { LeadLimitModal } from "./_components/lead-limit-modal";
import { LeadUsageMeter } from "../_components/lead-usage-meter";
import { AddLeadModal } from "./_components/add-lead-modal";
import { ImportCsvModal } from "./_components/import-csv-modal";
import { LeadsOnboarding } from "./_components/leads-onboarding";
import { HotLeadsIndicator } from "./_components/hot-leads-indicator";

interface LeadsPageSearchParams {
  search?: string;
  status?: string;
  salesStatus?: string;
  industry?: string;
  assignee?: string;
  priority?: string;
  sort?: string;
  direction?: string;
  page?: string;
  [key: string]: string | undefined;
}

const VALID_STATUSES = new Set<string>(Object.values(LeadStatus));
const VALID_SALES_STATUSES = new Set<string>(Object.values(SalesStatus));
const VALID_SORT_FIELDS = new Set<string>(["createdAt", "leadScore", "name"]);

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<LeadsPageSearchParams>;
}) {
  const params = await searchParams;
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;
  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";
  // Hard security boundary, not just a UI default — a Member's leads list is always scoped to
  // their own assigned leads server-side (see getLeadsPage), regardless of any `assignee`
  // query-string param they might set by hand.
  const viewerUserId = isAdmin ? undefined : session.user.id;

  const status = params.status && VALID_STATUSES.has(params.status) ? (params.status as LeadStatus) : undefined;
  const salesStatus =
    params.salesStatus && VALID_SALES_STATUSES.has(params.salesStatus) ? (params.salesStatus as SalesStatus) : undefined;
  // Undefined (no `sort` query param yet) means the list is on the default sales-workflow
  // ordering handled inside getLeadsPage — only an explicit column-header click pins a single field.
  const sortField: LeadSortField | undefined =
    params.sort && VALID_SORT_FIELDS.has(params.sort) ? (params.sort as LeadSortField) : undefined;
  const sortDirection: SortDirection = params.direction === "asc" ? "asc" : "desc";
  const page = params.page ? Math.max(1, Number.parseInt(params.page, 10) || 1) : 1;
  // Admin-only, same as the `assignee` filter above - ignored entirely for a non-admin caller so a
  // manipulated query string can't do anything a Member's own view doesn't already allow.
  const priority = isAdmin && params.priority === "hot" ? ("hot" as const) : undefined;

  const [{ leads, totalCount, totalPages }, industries, company, totalLeadsForCompany, flags, hotLeadsCount] = await Promise.all([
    getLeadsPage(
      companyId,
      {
        search: params.search,
        status,
        salesStatus,
        industry: params.industry || undefined,
        // Admin's main Leads list is scoped to unassigned leads only (see LeadsTable/getLeadsPage
        // usage below) — once a Team Member is assigned a lead, it belongs on their own leads view,
        // not the Admin's. This reuses the existing "unassigned" assignee filter value rather than
        // adding a new field; a manipulated `assignee` query param can't override it for an admin
        // caller, same hard-boundary pattern as viewerUserId does for a non-admin caller below.
        assignee: isAdmin ? "unassigned" : params.assignee || undefined,
        priority,
        sortField,
        sortDirection,
        page,
      },
      viewerUserId,
    ),
    getLeadIndustries(companyId),
    prisma.company.findUnique({ where: { id: companyId }, select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true, timezone: true } }),
    prisma.lead.count({ where: { companyId } }),
    getCompanyFeatureFlags(companyId),
    isAdmin ? getHotLeadsCount(companyId) : Promise.resolve(0),
  ]);
  const isTrialLimited = !flags.leadManagement;
  const companyTimezone = company?.timezone ?? "UTC";
  const usage = await getLeadUsage(
    companyId,
    company?.subscriptionPlanCode ?? "FREE",
    company ? isTrialActive(company) : false,
  );
  const hasNoLeadsAtAll = totalLeadsForCompany === 0;

  const emptyTitle = !isAdmin
    ? dict.leads.member.emptyTitle
    : priority === "hot"
      ? dict.leads.hotLeadsFilter.emptyTitle
      : undefined;
  const emptyDescription = !isAdmin
    ? dict.leads.member.emptyDescription
    : priority === "hot"
      ? dict.leads.hotLeadsFilter.emptyDescription
      : undefined;

  return (
    <div className="space-y-6">
      {usage.isAtLimit && usage.limit !== null && <LeadLimitModal limit={usage.limit} />}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {isAdmin ? dict.leads.title : dict.leads.member.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isAdmin ? dict.leads.subtitle : dict.leads.member.subtitle}
          </p>
        </div>
        {isAdmin && (
          <div className="flex shrink-0 items-center gap-3 pt-1">
            {hotLeadsCount > 0 && <HotLeadsIndicator count={hotLeadsCount} dict={dict} />}
            <LeadUsageMeter usage={usage} />
            <ImportCsvModal dict={dict} locked={isTrialLimited} />
            <AddLeadModal dict={dict} locked={isTrialLimited} />
          </div>
        )}
      </div>

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.leads} />

      {isTrialLimited && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          Your trial has ended. Upgrade to Starter to keep capturing real leads from your own site.
        </p>
      )}

      {isAdmin && hasNoLeadsAtAll ? (
        <LeadsOnboarding dict={dict} locked={isTrialLimited} />
      ) : (
        <>
          <div data-tour-id="tour-lead-inbound-capture">
            <LeadsFilters dict={dict} industries={industries} />
          </div>

          <DashboardSection icon="📋" sectionLabel="Lead Table" defaultOpen>
            <LeadsTable
              leads={leads}
              dict={dict}
              locale={locale}
              timeZone={companyTimezone}
              sortField={sortField}
              sortDirection={sortDirection}
              searchParams={params}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              isAdmin={isAdmin}
            />

            {totalCount > 0 && <Pagination page={page} totalPages={totalPages} dict={dict} searchParams={params} />}
          </DashboardSection>
        </>
      )}
    </div>
  );
}
