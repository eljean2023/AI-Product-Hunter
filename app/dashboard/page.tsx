import { Flame, Gauge, Sparkles, Package } from "lucide-react";
import { requireSession } from "../../lib/auth/session";
import { prisma } from "../../lib/prisma";
import { getLocale } from "../../lib/locale/cookie";
import { getDictionary } from "../../utils/languages";
import {
  getValidationTrend,
  getDashboardStats,
  getProductsByDayChartData,
  getProductsByCategoryChartData,
  getProductsByScoreChartData,
  getProductsPerMember,
  getProductUsage,
  getRecentActivity,
  getTodaysReviews,
} from "../../lib/products/queries";
import { getCompanyFeatureFlags } from "../../lib/subscriptions/features";
import { isTrialActive } from "../../lib/subscriptions/trial";
import { Card } from "../../components/ui/card";
import { AIGuide } from "../../components/ai-guide/ai-guide";
import { ExecutiveSummarySection } from "./_components/executive-summary-section";
import { DashboardSection } from "./_components/dashboard-section";
import { StatCard } from "./_components/stat-card";
import { ProductUsageMeter } from "./_components/product-usage-meter";
import { ProductsByDayChart } from "./_components/products-by-day-chart";
import { ProductsByScoreChart } from "./_components/products-by-score-chart";
import { ProductsByCategoryChart } from "./_components/products-by-category-chart";
import { ValidationTrendChart } from "./_components/validation-trend-chart";
import { GroupedRecentActivity } from "./_components/grouped-recent-activity";
import { TodaysReviews } from "./_components/todays-reviews";
import { MemberDashboard } from "./_components/member-dashboard";

export default async function DashboardOverviewPage() {
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;
  // Members (plain USER role) get an entirely separate personal-workspace dashboard — see
  // app/dashboard/_components/member-dashboard.tsx — not this admin view.
  const isAdminRole = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";

  const companyRecord = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true, timezone: true },
  });
  const companyTimezone = companyRecord?.timezone ?? "UTC";

  if (!isAdminRole) {
    return <MemberDashboard companyId={companyId} userId={session.user.id} locale={locale} timeZone={companyTimezone} />;
  }

  const [stats, productsByDay, productsByScore, productsByCategory, validationTrend, recentActivity, todaysReviews, flags, productsPerMember] =
    await Promise.all([
      getDashboardStats(companyId, companyTimezone),
      getProductsByDayChartData(companyId, companyTimezone),
      getProductsByScoreChartData(companyId),
      getProductsByCategoryChartData(companyId),
      getValidationTrend(companyId, companyTimezone),
      // Grouped by member and collapsed into an accordion below (GroupedRecentActivity), so a
      // higher take than the old flat table's 10 stays readable while giving each member's
      // group enough history to be worth expanding.
      getRecentActivity(companyId, 50),
      getTodaysReviews(companyId, companyTimezone),
      getCompanyFeatureFlags(companyId),
      getProductsPerMember(companyId),
    ]);
  const isTrialLimited = !flags.productDiscovery;
  const usage = await getProductUsage(
    companyId,
    companyRecord?.subscriptionPlanCode ?? "FREE",
    companyRecord ? isTrialActive(companyRecord) : false,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.dashboardHome.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.dashboardHome.subtitle}</p>
        </div>
        <div className="shrink-0 pt-1">
          <ProductUsageMeter usage={usage} />
        </div>
      </div>

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.dashboard} />

      {isTrialLimited && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          Your trial has ended. Upgrade to Starter to keep using your real dashboard.
        </p>
      )}

      <ExecutiveSummarySection title="Executive Summary">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={dict.dashboardHome.totalLeads} value={stats.totalProducts} icon={Package} />
          <StatCard label={dict.dashboardHome.hotLeads} value={stats.highOpportunityProducts} icon={Flame} accent />
          <div data-tour-id="tour-ai-lead-scoring">
            <StatCard label={dict.dashboardHome.averageLeadScore} value={stats.averageOpportunityScore} icon={Gauge} />
          </div>
          <StatCard label={dict.dashboardHome.newLeadsToday} value={stats.newProductsToday} icon={Sparkles} />
        </div>
      </ExecutiveSummarySection>

      <DashboardSection icon="📅" sectionLabel={dict.evaluation.todaysReviewsTitle}>
        <TodaysReviews items={todaysReviews} dict={dict} locale={locale} timeZone={companyTimezone} />
      </DashboardSection>

      <DashboardSection icon="👥" sectionLabel={dict.dashboardHome.leadsPerMemberTitle}>
        <Card>
          {productsPerMember.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{dict.dashboardHome.leadsPerMemberEmpty}</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {productsPerMember.map((entry) => (
                <li key={entry.userId} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-slate-800 dark:text-slate-200">{entry.name}</span>
                  <span className="font-medium text-slate-600 dark:text-slate-400">{entry.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </DashboardSection>

      <DashboardSection icon="📊" sectionLabel="Charts">
        <div className="grid gap-4 lg:grid-cols-2">
          <ProductsByDayChart
            data={productsByDay}
            title={dict.dashboardHome.leadsByDayChartTitle}
            emptyLabel={dict.dashboardHome.emptyStateTitle}
          />
          <ProductsByScoreChart
            data={productsByScore}
            title={dict.dashboardHome.leadsByScoreChartTitle}
            emptyLabel={dict.dashboardHome.emptyStateTitle}
          />
        </div>

        <ValidationTrendChart
          data={validationTrend}
          title={dict.dashboardHome.conversionTrendChartTitle}
          emptyLabel={dict.dashboardHome.emptyStateTitle}
        />
      </DashboardSection>

      <DashboardSection icon="🏭" sectionLabel={dict.dashboardHome.leadsByIndustryChartTitle}>
        <ProductsByCategoryChart
          data={productsByCategory}
          title={dict.dashboardHome.leadsByIndustryChartTitle}
          emptyLabel={dict.dashboardHome.emptyStateTitle}
        />
      </DashboardSection>

      <DashboardSection icon="🕒" sectionLabel={dict.dashboardHome.recentActivityTitle}>
        <div data-tour-id="tour-audit-logs">
          <GroupedRecentActivity
            items={recentActivity}
            title={dict.dashboardHome.recentActivityTitle}
            emptyLabel={dict.dashboardHome.noActivity}
            countLabel={dict.dashboardHome.recentActivityCountLabel}
            systemLabel={dict.dashboardHome.recentActivitySystemLabel}
            locale={locale}
            timeZone={companyTimezone}
          />
        </div>
      </DashboardSection>
    </div>
  );
}
