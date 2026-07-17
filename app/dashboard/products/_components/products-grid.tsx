import { Package } from "lucide-react";
import { Card } from "../../../../components/ui/card";
import { EmptyState } from "../../../../components/ui/empty-state";
import { ProductOpportunityCard } from "./product-opportunity-card";
import type { Product } from "../../../../generated/prisma/client";
import type { LanguageDictionary, Locale } from "../../../../utils/languages";

type ProductRow = Product & { createdBy: { id: string; name: string } | null };

export function ProductsGrid({
  products,
  dict,
  locale,
  timeZone,
  basePath = "/dashboard",
  emptyTitle,
  emptyDescription,
  isAdmin = false,
}: {
  products: ProductRow[];
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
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

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductOpportunityCard
          key={product.id}
          product={product}
          dict={dict}
          locale={locale}
          timeZone={timeZone}
          basePath={basePath}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  );
}
