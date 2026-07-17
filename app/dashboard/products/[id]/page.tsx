import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireSession } from "../../../../lib/auth/session";
import { getLocale } from "../../../../lib/locale/cookie";
import { getDictionary } from "../../../../utils/languages";
import { getProductById, STRONG_OPPORTUNITY_THRESHOLD } from "../../../../lib/products/queries";
import { WORTH_TESTING_THRESHOLD, CAUTION_THRESHOLD } from "../../../../lib/products/scoring";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import { Card } from "../../../../components/ui/card";
import { PageHeader } from "../../_components/page-header";
import { Badge, type BadgeVariant } from "../../../../components/ui/badge";
import { HighOpportunityBadge } from "../../../../components/ui/high-opportunity-badge";
import { ProductNotes } from "./_components/product-notes";
import { ProductTimeline, type TimelineEntry } from "./_components/product-timeline";
import { DeleteProductButton } from "./_components/delete-product-button";
import { EvaluationCard } from "./_components/evaluation-card";
import { OpportunityExplanation } from "../../../../components/products/opportunity-explanation";
import { OpportunityGauge } from "../../../../components/products/opportunity-gauge";

function riskLevelForScore(score: number): { variant: BadgeVariant; key: "riskHigh" | "riskMedium" | "riskLow" } {
  if (score >= STRONG_OPPORTUNITY_THRESHOLD) return { variant: "warning", key: "riskHigh" };
  if (score >= WORTH_TESTING_THRESHOLD) return { variant: "info", key: "riskMedium" };
  return { variant: "neutral", key: "riskLow" };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const isAdmin = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";

  const product = await getProductById(session.user.companyId, id, isAdmin ? undefined : session.user.id);
  if (!product) notFound();

  const timelineEntries: TimelineEntry[] = [
    ...product.analyses.map((entry) => ({
      id: `score-${entry.id}`,
      message: `Opportunity score updated to ${entry.score}`,
      createdAt: entry.createdAt,
    })),
    ...product.activityLogs.map((entry) => ({
      id: `activity-${entry.id}`,
      message: entry.message,
      createdAt: entry.createdAt,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const companyTimezone = product.company?.timezone ?? "UTC";

  const recommendationLabel = product.productRecommendation
    ? (dict.productDetail.recommendationLabels[
        product.productRecommendation as keyof typeof dict.productDetail.recommendationLabels
      ] ?? product.productRecommendation)
    : "—";
  const risk = riskLevelForScore(product.opportunityScore);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/products"
        className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-emerald-500 dark:text-stone-400 dark:hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.productDetail.backToProducts}
      </Link>

      <PageHeader
        eyebrow={dict.nav.products}
        title={product.name}
        subtitle={product.category}
        action={
          <div className="flex items-center gap-2">
            {product.opportunityScore >= STRONG_OPPORTUNITY_THRESHOLD && <HighOpportunityBadge label={dict.common.highOpportunityLabel} />}
            <Badge variant="neutral">
              {dict.productDetail.createdByLabel}: {product.createdBy?.name ?? dict.productDetail.createdByUnknownBadge}
            </Badge>
            {isAdmin && <DeleteProductButton productId={product.id} dict={dict} />}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-stone-800 dark:text-stone-200">{dict.productDetail.productInfoTitle}</h2>
          <dl className="space-y-2 text-sm">
            <InfoRow label={dict.analyzeProduct.nameLabel} value={product.name} />
            <InfoRow label={dict.analyzeProduct.categoryLabel} value={product.category} />
            <InfoRow
              label={dict.products.columns.date}
              value={formatInTimeZone(product.createdAt, companyTimezone, locale, { dateStyle: "medium", timeStyle: "short" })}
            />
          </dl>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-stone-800 dark:text-stone-200">{dict.productDetail.inputsTitle}</h2>
          <dl className="space-y-2 text-sm">
            <InfoRow label={dict.analyzeProduct.supplierCostLabel} value={product.supplierCost !== null ? String(product.supplierCost) : "—"} />
            <InfoRow label={dict.analyzeProduct.sellingPriceLabel} value={product.sellingPrice !== null ? String(product.sellingPrice) : "—"} />
            <InfoRow
              label={dict.analyzeProduct.competitionLevelLabel}
              value={product.competitionLevel ? dict.analyzeProduct.levelOptions[product.competitionLevel as "LOW" | "MEDIUM" | "HIGH"] : "—"}
            />
            <InfoRow
              label={dict.analyzeProduct.estimatedDemandLabel}
              value={product.estimatedDemand ? dict.analyzeProduct.levelOptions[product.estimatedDemand as "LOW" | "MEDIUM" | "HIGH"] : "—"}
            />
            <InfoRow label="Margin" value={product.marginPct !== null ? `${product.marginPct}%` : "—"} />
          </dl>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-stone-800 dark:text-stone-200">{dict.productDetail.aiAnalysisTitle}</h2>

          <div className="flex items-center justify-between">
            <OpportunityGauge score={product.opportunityScore} label={dict.dashboard.leadScoreLabel} />
            <Badge variant={risk.variant}>{dict.dashboard[risk.key]}</Badge>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Badge variant="info">{recommendationLabel}</Badge>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-xs uppercase tracking-wide text-stone-500">{dict.productDetail.confidenceLabel}</p>
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                {product.confidenceScore != null ? `${Math.round(product.confidenceScore * 100)}%` : "—"}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-700 ease-out"
                style={{ width: `${product.confidenceScore != null ? Math.round(product.confidenceScore * 100) : 0}%` }}
              />
            </div>
          </div>

          <OpportunityExplanation marketAnalysis={product.marketAnalysis} productRecommendation={product.productRecommendation} dict={dict} />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-stone-800 dark:text-stone-200">{dict.evaluation.cardTitle}</h2>
          <EvaluationCard
            productId={product.id}
            currentEvaluationStatus={product.evaluationStatus}
            currentNextStep={product.nextStep}
            currentReviewAt={product.reviewAt}
            dict={dict}
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-stone-800 dark:text-stone-200">{dict.productDetail.notesTitle}</h2>
          <ProductNotes
            productId={product.id}
            notes={product.notes.map((note) => ({
              id: note.id,
              body: note.body,
              createdAt: note.createdAt,
              authorName: note.author.name,
            }))}
            dict={dict}
            locale={locale}
            timeZone={companyTimezone}
          />
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-stone-800 dark:text-stone-200">{dict.productDetail.timelineTitle}</h2>
          <ProductTimeline entries={timelineEntries} dict={dict} locale={locale} timeZone={companyTimezone} />
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-stone-500">{label}</dt>
      <dd className="text-right text-stone-800 dark:text-stone-200">{value}</dd>
    </div>
  );
}
