import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { getMockProductCategories, getMockProductsPage } from "../../../lib/demo-sandbox/mock-data";
import { MOCK_COMPANY_TIMEZONE } from "../../../lib/demo-sandbox/constants";
import type { ProductSortField, SortDirection } from "../../../lib/products/queries";
import { EvaluationStatus } from "../../../generated/prisma/client";
import { ProductsFilters } from "../../dashboard/products/_components/products-filters";
import { ProductsTable } from "../../dashboard/products/_components/products-table";
import { Pagination } from "../../dashboard/products/_components/pagination";

interface ProductsPageSearchParams {
  search?: string;
  evaluationStatus?: string;
  category?: string;
  sort?: string;
  direction?: string;
  page?: string;
  [key: string]: string | undefined;
}

const VALID_EVALUATION_STATUSES = new Set<string>(Object.values(EvaluationStatus));
const VALID_SORT_FIELDS = new Set<string>(["createdAt", "opportunityScore", "name"]);

export default async function DemoSandboxProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductsPageSearchParams>;
}) {
  const params = await searchParams;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const evaluationStatus =
    params.evaluationStatus && VALID_EVALUATION_STATUSES.has(params.evaluationStatus)
      ? (params.evaluationStatus as EvaluationStatus)
      : undefined;
  const sortField: ProductSortField | undefined =
    params.sort && VALID_SORT_FIELDS.has(params.sort) ? (params.sort as ProductSortField) : undefined;
  const sortDirection: SortDirection = params.direction === "asc" ? "asc" : "desc";
  const page = params.page ? Math.max(1, Number.parseInt(params.page, 10) || 1) : 1;

  const { products, totalCount, totalPages } = getMockProductsPage({
    search: params.search,
    evaluationStatus,
    category: params.category || undefined,
    sortField,
    sortDirection,
    page,
  });
  const categories = getMockProductCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.products.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.products.subtitle}</p>
      </div>

      <div data-tour-id="tour-lead-inbound-capture">
        <ProductsFilters dict={dict} categories={categories} />
      </div>

      <ProductsTable
        products={products}
        dict={dict}
        locale={locale}
        timeZone={MOCK_COMPANY_TIMEZONE}
        sortField={sortField}
        sortDirection={sortDirection}
        searchParams={params}
        basePath="/demo-sandbox"
      />

      {totalCount > 0 && (
        <Pagination page={page} totalPages={totalPages} dict={dict} searchParams={params} basePath="/demo-sandbox/products" />
      )}
    </div>
  );
}
