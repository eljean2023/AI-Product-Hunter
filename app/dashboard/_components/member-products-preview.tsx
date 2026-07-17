import Link from "next/link";
import { Card } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Badge } from "../../../components/ui/badge";
import { HighOpportunityBadge } from "../../../components/ui/high-opportunity-badge";
import type { Product } from "../../../generated/prisma/client";
import type { LanguageDictionary } from "../../../utils/languages";
import { STRONG_OPPORTUNITY_THRESHOLD } from "../../../lib/products/queries";
import { EVALUATION_STATUS_BADGE_VARIANT } from "../../../lib/products/constants";

type ProductRow = Product & { createdBy: { id: string; name: string } | null };

export function MemberProductsPreview({
  products,
  dict,
}: {
  products: ProductRow[];
  dict: LanguageDictionary;
}) {
  const t = dict.dashboardHome.myLeadsPreview;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t.title}</h3>
        <Link href="/dashboard/products" className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400">
          {t.viewAllLink}
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState title={dict.products.member.emptyTitle} description={dict.products.member.emptyDescription} />
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {products.map((product) => (
            <li key={product.id} className="flex items-center justify-between gap-3 py-2.5">
              <Link href={`/dashboard/products/${product.id}`} className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-800 hover:text-emerald-500 dark:text-slate-200 dark:hover:text-emerald-300">
                  {product.name}
                </span>
                <span className="block truncate text-xs text-slate-500">{product.category}</span>
              </Link>
              <div className="flex shrink-0 items-center gap-2">
                {product.opportunityScore >= STRONG_OPPORTUNITY_THRESHOLD && <HighOpportunityBadge label={dict.common.highOpportunityLabel} />}
                <Badge variant={EVALUATION_STATUS_BADGE_VARIANT[product.evaluationStatus] ?? "neutral"}>
                  {dict.evaluation.evaluationStatusOptions[product.evaluationStatus] ?? product.evaluationStatus}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
