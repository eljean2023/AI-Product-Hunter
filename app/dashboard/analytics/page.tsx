import Link from "next/link";
import { LayoutGrid, Lock, Smartphone, Tablet, Timer, TrendingUp, Zap } from "lucide-react";
import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import {
  getAlertResponseSpeedMetrics,
  getCategoryOpportunityMatrix,
  getProductVolumeForecast,
  getPushSubscriptionStats,
} from "../../../lib/products/analytics-queries";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { PageHeader } from "../_components/page-header";
import { ExecutiveSummarySection } from "../_components/executive-summary-section";
import { DashboardSection } from "../_components/dashboard-section";
import { StatCard } from "../_components/stat-card";
import { ProductVolumeForecastChart } from "../_components/product-volume-forecast-chart";
import { CategoryOpportunityMatrixChart } from "../_components/category-opportunity-matrix-chart";
import { AlertResponseSpeedChart } from "../_components/alert-response-speed-chart";

export default async function AnalyticsPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={dict.nav.sectionIntelligence} title={dict.analyticsPage.title} subtitle={dict.analyticsPage.subtitle} />

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.analytics} />

      {isTrialLimited ? (
        <AnalyticsLockedState />
      ) : (
        <AnalyticsContent dict={dict} companyId={companyId} />
      )}
    </div>
  );
}

// Hardcoded English copy — matches the precedent set by LockedFeatureModal /
// TrialUpgradeBanner (net-new trial UX, deliberately kept out of utils/languages.ts).
function AnalyticsLockedState() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
        <Lock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
      </div>
      <p className="text-sm font-semibold text-stone-900 dark:text-stone-50">Your trial has ended.</p>
      <p className="max-w-sm text-sm text-stone-600 dark:text-stone-400">
        Upgrade to Starter to keep seeing analytics from your own products.
      </p>
      <Link
        href="/dashboard/billing"
        className="mt-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600"
      >
        View Plans
      </Link>
    </div>
  );
}

async function AnalyticsContent({
  dict,
  companyId,
}: {
  dict: ReturnType<typeof getDictionary>;
  companyId: string;
}) {
  const [productVolumeForecast, categoryOpportunity, responseSpeed, pushStats] = await Promise.all([
    getProductVolumeForecast(companyId),
    getCategoryOpportunityMatrix(companyId),
    getAlertResponseSpeedMetrics(companyId),
    getPushSubscriptionStats(companyId),
  ]);

  return (
    <>
      <ExecutiveSummarySection title="Executive Summary">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={dict.analyticsPage.statActivePushDevices} value={pushStats.totalActive} icon={Zap} accent />
          <StatCard label={dict.analyticsPage.statIosDevices} value={pushStats.iosActive} icon={Smartphone} />
          <StatCard label={dict.analyticsPage.statAndroidDevices} value={pushStats.androidActive} icon={Tablet} />
          <StatCard label={dict.analyticsPage.statAvgResponseTime} value={responseSpeed.averageSeconds} icon={Timer} />
        </div>
      </ExecutiveSummarySection>

      <DashboardSection icon={<TrendingUp className="h-4 w-4" />} sectionLabel={dict.analyticsPage.leadVolumeForecastTitle}>
        <ProductVolumeForecastChart
          data={productVolumeForecast}
          title={dict.analyticsPage.leadVolumeForecastTitle}
          newProductsLabel={dict.analyticsPage.leadVolumeNewLeadsLabel}
          cumulativeLabel={dict.analyticsPage.leadVolumeCumulativeLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
      </DashboardSection>

      <DashboardSection icon={<LayoutGrid className="h-4 w-4" />} sectionLabel={dict.analyticsPage.industryDominanceMatrixTitle}>
        <CategoryOpportunityMatrixChart
          data={categoryOpportunity}
          title={dict.analyticsPage.industryDominanceMatrixTitle}
          opportunityValueLabel={dict.analyticsPage.industryDominancePipelineValueLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
      </DashboardSection>

      <DashboardSection icon={<Zap className="h-4 w-4" />} sectionLabel={dict.analyticsPage.agentResponseSpeedTitle}>
        <AlertResponseSpeedChart
          data={responseSpeed.buckets}
          title={dict.analyticsPage.agentResponseSpeedTitle}
          averageSeconds={responseSpeed.averageSeconds}
          averageLabel={dict.analyticsPage.agentResponseSpeedAverageLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
      </DashboardSection>
    </>
  );
}
