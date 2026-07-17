import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Package } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { EmptyState } from "../../../../components/ui/empty-state";
import { Badge } from "../../../../components/ui/badge";
import { HighOpportunityBadge } from "../../../../components/ui/high-opportunity-badge";
import { DeleteProductRowButton } from "./delete-product-row-button";
import { buildProductsHref } from "../../../../lib/products/url";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import type { Product } from "../../../../generated/prisma/client";
import type { LanguageDictionary, Locale } from "../../../../utils/languages";
import { STRONG_OPPORTUNITY_THRESHOLD, type ProductSortField, type SortDirection } from "../../../../lib/products/queries";
import { EVALUATION_STATUS_BADGE_VARIANT } from "../../../../lib/products/constants";

type ProductRow = Product & { createdBy: { id: string; name: string } | null };

export function ProductsTable({
  products,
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
  products: ProductRow[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
  sortField: ProductSortField | undefined;
  sortDirection: SortDirection;
  searchParams: Record<string, string | undefined>;
  basePath?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  isAdmin?: boolean;
}) {
  if (products.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Package}
          title={emptyTitle ?? dict.products.emptyTitle}
          description={emptyDescription ?? dict.products.emptyDescription}
        />
      </Card>
    );
  }

  function sortHref(field: ProductSortField): string {
    const nextDirection: SortDirection = sortField === field && sortDirection === "desc" ? "asc" : "desc";
    return buildProductsHref(searchParams, { sort: field, direction: nextDirection, page: undefined }, `${basePath}/products`);
  }

  function sortIcon(field: ProductSortField): ReactNode {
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
            <SortableHeader label={dict.products.columns.name} href={sortHref("name")} icon={sortIcon("name")} />
            <th className="px-4 py-3 font-medium">{dict.products.columns.category}</th>
            <SortableHeader label={dict.products.columns.score} href={sortHref("opportunityScore")} icon={sortIcon("opportunityScore")} />
            <th className="px-4 py-3 font-medium">{dict.products.columns.recommendation}</th>
            <th className="px-4 py-3 font-medium">{dict.products.columns.evaluationStatus}</th>
            <SortableHeader label={dict.products.columns.date} href={sortHref("createdAt")} icon={sortIcon("createdAt")} />
            <th className="px-4 py-3 font-medium">{dict.products.columns.createdBy}</th>
            {isAdmin && <th className="px-4 py-3 text-right font-medium">{dict.products.columns.actions}</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {products.map((product) => (
            <tr key={product.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/60">
              <td className="px-4 py-3">
                <Link
                  href={`${basePath}/products/${product.id}`}
                  className="font-medium text-slate-900 hover:text-emerald-500 dark:text-slate-100 dark:hover:text-emerald-300"
                >
                  {product.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{product.category}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{product.opportunityScore}</span>
                  {product.opportunityScore >= STRONG_OPPORTUNITY_THRESHOLD && (
                    <HighOpportunityBadge label={dict.common.highOpportunityLabel} />
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                {product.productRecommendation
                  ? (dict.productDetail.recommendationLabels[
                      product.productRecommendation as keyof typeof dict.productDetail.recommendationLabels
                    ] ?? product.productRecommendation)
                  : "—"}
              </td>
              <td className="px-4 py-3">
                <Badge variant={EVALUATION_STATUS_BADGE_VARIANT[product.evaluationStatus] ?? "neutral"}>
                  {dict.evaluation.evaluationStatusOptions[product.evaluationStatus] ?? product.evaluationStatus}
                </Badge>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                {formatInTimeZone(product.createdAt, timeZone, locale, { dateStyle: "medium" })}
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{product.createdBy?.name ?? "—"}</td>
              {isAdmin && (
                <td className="px-4 py-3 text-right">
                  <DeleteProductRowButton productId={product.id} dict={dict} />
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
