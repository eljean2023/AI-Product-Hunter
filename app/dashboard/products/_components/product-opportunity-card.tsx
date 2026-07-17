import Link from "next/link";
import { Card } from "../../../../components/ui/card";
import { Badge, type BadgeVariant } from "../../../../components/ui/badge";
import { OpportunityGauge } from "../../../../components/products/opportunity-gauge";
import { ProductCardMenu } from "./product-card-menu";
import { decodeMarketAnalysis } from "../../../../lib/products/analysis-format";
import { marginTier, demandTier, competitionTier, priceBand, type SignalTier } from "../../../../lib/products/card-signals";
import { EVALUATION_STATUS_BADGE_VARIANT } from "../../../../lib/products/constants";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import type { Product } from "../../../../generated/prisma/client";
import type { LanguageDictionary, Locale } from "../../../../utils/languages";

type ProductWithCreator = Product & { createdBy: { id: string; name: string } | null };

const RECOMMENDATION_BADGE_VARIANT: Record<string, BadgeVariant> = {
  STRONG_OPPORTUNITY: "opportunity",
  WORTH_TESTING: "info",
  PROCEED_WITH_CAUTION: "warning",
  HIGH_RISK: "neutral",
};

const TIER_BADGE_VARIANT: Record<SignalTier, BadgeVariant> = {
  positive: "success",
  neutral: "neutral",
  negative: "warning",
};

export function ProductOpportunityCard({
  product,
  dict,
  locale,
  timeZone,
  basePath = "/dashboard",
  isAdmin = false,
}: {
  product: ProductWithCreator;
  dict: LanguageDictionary;
  locale: Locale;
  timeZone: string;
  basePath?: string;
  isAdmin?: boolean;
}) {
  const href = `${basePath}/products/${product.id}`;
  const recommendationLabel = product.productRecommendation
    ? (dict.productDetail.recommendationLabels[product.productRecommendation as keyof typeof dict.productDetail.recommendationLabels] ??
      product.productRecommendation)
    : "—";

  const analysis = decodeMarketAnalysis(product.marketAnalysis);
  const topSignal =
    analysis && analysis.signals.length > 0
      ? analysis.signals.reduce((top, current) => (Math.abs(current.weight) > Math.abs(top.weight) ? current : top))
      : null;

  const marginValue = product.marginPct !== null ? `${Math.round(product.marginPct)}%` : "—";
  const marginTierValue = marginTier(product.marginPct !== null ? product.marginPct / 100 : null);

  const demandLevel = product.estimatedDemand as "LOW" | "MEDIUM" | "HIGH" | null;
  const demandValue = demandLevel ? dict.analyzeProduct.levelOptions[demandLevel] : "—";
  const demandTierValue = demandTier(demandLevel);

  const competitionLevel = product.competitionLevel as "LOW" | "MEDIUM" | "HIGH" | null;
  const competitionValue = competitionLevel ? dict.analyzeProduct.levelOptions[competitionLevel] : "—";
  const competitionTierValue = competitionTier(competitionLevel);

  const sellingPrice = product.sellingPrice !== null ? Number(product.sellingPrice) : null;
  const priceInfo = priceBand(sellingPrice);
  const priceValue = sellingPrice !== null ? `$${sellingPrice.toFixed(2)}` : "—";

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={href}
            className="block truncate text-sm font-semibold text-stone-900 hover:text-orange-600 dark:text-stone-50 dark:hover:text-orange-400"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">{product.category}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Badge variant={EVALUATION_STATUS_BADGE_VARIANT[product.evaluationStatus] ?? "neutral"}>
            {dict.evaluation.evaluationStatusOptions[product.evaluationStatus] ?? product.evaluationStatus}
          </Badge>
          {isAdmin && <ProductCardMenu productId={product.id} dict={dict} />}
        </div>
      </div>

      <Link href={href} className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <OpportunityGauge score={product.opportunityScore} size={60} />
          <Badge
            variant={product.productRecommendation ? (RECOMMENDATION_BADGE_VARIANT[product.productRecommendation] ?? "neutral") : "neutral"}
            className="shrink-0 text-right"
          >
            {recommendationLabel}
          </Badge>
        </div>

        {topSignal && <p className="line-clamp-2 text-xs text-stone-600 dark:text-stone-400">{topSignal.detail}</p>}

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-stone-100 pt-3 dark:border-stone-800/60">
          <SignalPill label={dict.products.card.marginLabel} value={marginValue} tier={marginTierValue} />
          <SignalPill label={dict.products.card.demandLabel} value={demandValue} tier={demandTierValue} />
          <SignalPill label={dict.products.card.competitionLabel} value={competitionValue} tier={competitionTierValue} />
          <SignalPill
            label={dict.products.card.priceLabel}
            value={priceInfo ? `${priceValue} · ${dict.products.priceBandLabels[priceInfo.code]}` : priceValue}
            tier={priceInfo?.tier ?? null}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500">
          <span>{formatInTimeZone(product.createdAt, timeZone, locale, { dateStyle: "medium" })}</span>
          {product.createdBy && (
            <span>
              {dict.products.card.analyzedByPrefix} {product.createdBy.name}
            </span>
          )}
        </div>
      </Link>
    </Card>
  );
}

function SignalPill({ label, value, tier }: { label: string; value: string; tier: SignalTier | null }) {
  const variant = tier ? TIER_BADGE_VARIANT[tier] : "neutral";
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="shrink-0 text-stone-500 dark:text-stone-400">{label}</span>
      <Badge variant={variant} className="truncate font-mono">
        {value}
      </Badge>
    </div>
  );
}
