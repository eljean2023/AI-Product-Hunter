import { requireSession } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import {
  getHighOpportunityCount,
  getProductCategories,
  getProductsPage,
  getProductUsage,
  type ProductSortField,
  type SortDirection,
} from "../../../lib/products/queries";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { EvaluationStatus } from "../../../generated/prisma/client";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { DashboardSection } from "../_components/dashboard-section";
import { ProductsFilters } from "./_components/products-filters";
import { ProductsTable } from "./_components/products-table";
import { Pagination } from "./_components/pagination";
import { ProductLimitModal } from "./_components/product-limit-modal";
import { ProductUsageMeter } from "../_components/product-usage-meter";
import { AnalyzeProductModal } from "./_components/analyze-product-modal";
import { ProductsOnboarding } from "./_components/products-onboarding";
import { HighOpportunityIndicator } from "./_components/high-opportunity-indicator";

interface ProductsPageSearchParams {
  search?: string;
  evaluationStatus?: string;
  category?: string;
  createdBy?: string;
  priority?: string;
  sort?: string;
  direction?: string;
  page?: string;
  [key: string]: string | undefined;
}

const VALID_EVALUATION_STATUSES = new Set<string>(Object.values(EvaluationStatus));
const VALID_SORT_FIELDS = new Set<string>(["createdAt", "opportunityScore", "name"]);

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductsPageSearchParams>;
}) {
  const params = await searchParams;
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;
  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";
  // Hard security boundary, not just a UI default — a Member's products list is always scoped to
  // their own analyzed products server-side (see getProductsPage), regardless of any `createdBy`
  // query-string param they might set by hand.
  const viewerUserId = isAdmin ? undefined : session.user.id;

  const evaluationStatus =
    params.evaluationStatus && VALID_EVALUATION_STATUSES.has(params.evaluationStatus)
      ? (params.evaluationStatus as EvaluationStatus)
      : undefined;
  const sortField: ProductSortField | undefined =
    params.sort && VALID_SORT_FIELDS.has(params.sort) ? (params.sort as ProductSortField) : undefined;
  const sortDirection: SortDirection = params.direction === "asc" ? "asc" : "desc";
  const page = params.page ? Math.max(1, Number.parseInt(params.page, 10) || 1) : 1;
  const priority = isAdmin && params.priority === "high" ? ("high" as const) : undefined;

  const [{ products, totalCount, totalPages }, categories, company, totalProductsForCompany, flags, highOpportunityCount] =
    await Promise.all([
      getProductsPage(
        companyId,
        {
          search: params.search,
          evaluationStatus,
          category: params.category || undefined,
          createdBy: isAdmin ? params.createdBy || undefined : undefined,
          priority,
          sortField,
          sortDirection,
          page,
        },
        viewerUserId,
      ),
      getProductCategories(companyId),
      prisma.company.findUnique({ where: { id: companyId }, select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true, timezone: true } }),
      prisma.product.count({ where: { companyId } }),
      getCompanyFeatureFlags(companyId),
      isAdmin ? getHighOpportunityCount(companyId) : Promise.resolve(0),
    ]);
  const isTrialLimited = !flags.productDiscovery;
  const usage = await getProductUsage(
    companyId,
    company?.subscriptionPlanCode ?? "FREE",
    company ? isTrialActive(company) : false,
  );
  const hasNoProductsAtAll = totalProductsForCompany === 0;

  const emptyTitle = !isAdmin
    ? dict.products.member.emptyTitle
    : priority === "high"
      ? dict.products.highOpportunityFilter.emptyTitle
      : undefined;
  const emptyDescription = !isAdmin
    ? dict.products.member.emptyDescription
    : priority === "high"
      ? dict.products.highOpportunityFilter.emptyDescription
      : undefined;

  return (
    <div className="space-y-6">
      {usage.isAtLimit && usage.limit !== null && <ProductLimitModal limit={usage.limit} />}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {isAdmin ? dict.products.title : dict.products.member.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isAdmin ? dict.products.subtitle : dict.products.member.subtitle}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3 pt-1">
          {isAdmin && highOpportunityCount > 0 && <HighOpportunityIndicator count={highOpportunityCount} dict={dict} />}
          <ProductUsageMeter usage={usage} />
          <AnalyzeProductModal dict={dict} locked={isTrialLimited} />
        </div>
      </div>

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.products} />

      {isTrialLimited && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          Your trial has ended. Upgrade to Starter to keep analyzing products.
        </p>
      )}

      {hasNoProductsAtAll ? (
        <ProductsOnboarding dict={dict} locked={isTrialLimited} />
      ) : (
        <>
          <ProductsFilters dict={dict} categories={categories} />

          <DashboardSection icon="📦" sectionLabel="Product Table" defaultOpen>
            <ProductsTable
              products={products}
              dict={dict}
              locale={locale}
              timeZone={company?.timezone ?? "UTC"}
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
