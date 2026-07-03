import { requireSession } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { getLeadIndustries, getLeadsPage, type LeadSortField, type SortDirection } from "../../../lib/leads/queries";
import { LeadStatus } from "../../../generated/prisma/client";
import { LeadsFilters } from "./_components/leads-filters";
import { LeadsTable } from "./_components/leads-table";
import { Pagination } from "./_components/pagination";

interface LeadsPageSearchParams {
  search?: string;
  status?: string;
  industry?: string;
  sort?: string;
  direction?: string;
  page?: string;
  [key: string]: string | undefined;
}

const VALID_STATUSES = new Set<string>(Object.values(LeadStatus));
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

  const status = params.status && VALID_STATUSES.has(params.status) ? (params.status as LeadStatus) : undefined;
  const sortField: LeadSortField =
    params.sort && VALID_SORT_FIELDS.has(params.sort) ? (params.sort as LeadSortField) : "createdAt";
  const sortDirection: SortDirection = params.direction === "asc" ? "asc" : "desc";
  const page = params.page ? Math.max(1, Number.parseInt(params.page, 10) || 1) : 1;

  const [{ leads, totalCount, totalPages }, industries] = await Promise.all([
    getLeadsPage(companyId, {
      search: params.search,
      status,
      industry: params.industry || undefined,
      sortField,
      sortDirection,
      page,
    }),
    getLeadIndustries(companyId),
  ]);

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
        sortField={sortField}
        sortDirection={sortDirection}
        searchParams={params}
      />

      {totalCount > 0 && <Pagination page={page} totalPages={totalPages} dict={dict} searchParams={params} />}
    </div>
  );
}
