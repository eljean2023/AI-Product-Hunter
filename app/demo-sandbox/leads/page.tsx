import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { getMockLeadIndustries, getMockLeadsPage } from "../../../lib/demo-sandbox/mock-data";
import { MOCK_COMPANY_TIMEZONE } from "../../../lib/demo-sandbox/constants";
import type { LeadSortField, SortDirection } from "../../../lib/leads/queries";
import { LeadStatus, SalesStatus } from "../../../generated/prisma/client";
import { LeadsFilters } from "../../dashboard/leads/_components/leads-filters";
import { LeadsTable } from "../../dashboard/leads/_components/leads-table";
import { Pagination } from "../../dashboard/leads/_components/pagination";

interface LeadsPageSearchParams {
  search?: string;
  status?: string;
  salesStatus?: string;
  industry?: string;
  sort?: string;
  direction?: string;
  page?: string;
  [key: string]: string | undefined;
}

const VALID_STATUSES = new Set<string>(Object.values(LeadStatus));
const VALID_SALES_STATUSES = new Set<string>(Object.values(SalesStatus));
const VALID_SORT_FIELDS = new Set<string>(["createdAt", "leadScore", "name"]);

export default async function DemoSandboxLeadsPage({
  searchParams,
}: {
  searchParams: Promise<LeadsPageSearchParams>;
}) {
  const params = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const status = params.status && VALID_STATUSES.has(params.status) ? (params.status as LeadStatus) : undefined;
  const salesStatus =
    params.salesStatus && VALID_SALES_STATUSES.has(params.salesStatus) ? (params.salesStatus as SalesStatus) : undefined;
  const sortField: LeadSortField | undefined =
    params.sort && VALID_SORT_FIELDS.has(params.sort) ? (params.sort as LeadSortField) : undefined;
  const sortDirection: SortDirection = params.direction === "asc" ? "asc" : "desc";
  const page = params.page ? Math.max(1, Number.parseInt(params.page, 10) || 1) : 1;

  const { leads, totalCount, totalPages } = getMockLeadsPage({
    search: params.search,
    status,
    salesStatus,
    industry: params.industry || undefined,
    sortField,
    sortDirection,
    page,
  });
  const industries = getMockLeadIndustries();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.leads.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.leads.subtitle}</p>
      </div>

      <div data-tour-id="tour-lead-inbound-capture">
        <LeadsFilters dict={dict} industries={industries} />
      </div>

      <LeadsTable
        leads={leads}
        dict={dict}
        locale={locale}
        timeZone={MOCK_COMPANY_TIMEZONE}
        sortField={sortField}
        sortDirection={sortDirection}
        searchParams={params}
        basePath="/demo-sandbox"
      />

      {totalCount > 0 && (
        <Pagination page={page} totalPages={totalPages} dict={dict} searchParams={params} basePath="/demo-sandbox/leads" />
      )}
    </div>
  );
}
