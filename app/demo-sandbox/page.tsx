import { Flame, Gauge, Sparkles, Package } from "lucide-react";
import { getLocale } from "../../lib/locale/cookie";
import { getDictionary } from "../../utils/languages";
import {
  getMockValidationTrend,
  getMockDashboardStats,
  getMockProductsByDayChartData,
  getMockProductsByCategoryChartData,
  getMockProductsByScoreChartData,
  getMockRecentActivity,
  getMockTodaysReviews,
} from "../../lib/demo-sandbox/mock-data";
import { StatCard } from "../dashboard/_components/stat-card";
import { ProductsByDayChart } from "../dashboard/_components/products-by-day-chart";
import { ProductsByScoreChart } from "../dashboard/_components/products-by-score-chart";
import { ProductsByCategoryChart } from "../dashboard/_components/products-by-category-chart";
import { ValidationTrendChart } from "../dashboard/_components/validation-trend-chart";
import { RecentActivityTable } from "../dashboard/_components/recent-activity-table";
import { TodaysReviews } from "../dashboard/_components/todays-reviews";
import { MOCK_COMPANY_TIMEZONE } from "../../lib/demo-sandbox/constants";

export default async function DemoSandboxOverviewPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const stats = getMockDashboardStats();
  const productsByDay = getMockProductsByDayChartData();
  const productsByScore = getMockProductsByScoreChartData();
  const productsByCategory = getMockProductsByCategoryChartData();
  const validationTrend = getMockValidationTrend();
  const recentActivity = getMockRecentActivity();
  const todaysReviews = getMockTodaysReviews();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.dashboardHome.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.dashboardHome.subtitle}</p>
      </div>

      <TodaysReviews
        items={todaysReviews}
        dict={dict}
        locale={locale}
        timeZone={MOCK_COMPANY_TIMEZONE}
        basePath="/demo-sandbox"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={dict.dashboardHome.totalLeads} value={stats.totalProducts} icon={Package} />
        <StatCard label={dict.dashboardHome.hotLeads} value={stats.highOpportunityProducts} icon={Flame} accent />
        <div data-tour-id="tour-ai-lead-scoring">
          <StatCard label={dict.dashboardHome.averageLeadScore} value={stats.averageOpportunityScore} icon={Gauge} />
        </div>
        <StatCard label={dict.dashboardHome.newLeadsToday} value={stats.newProductsToday} icon={Sparkles} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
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
        <ProductsByCategoryChart
          data={productsByCategory}
          title={dict.dashboardHome.leadsByIndustryChartTitle}
          emptyLabel={dict.dashboardHome.emptyStateTitle}
        />
      </div>

      <ValidationTrendChart
        data={validationTrend}
        title={dict.dashboardHome.conversionTrendChartTitle}
        emptyLabel={dict.dashboardHome.emptyStateTitle}
      />

      <div data-tour-id="tour-audit-logs">
        <RecentActivityTable
          items={recentActivity}
          title={dict.dashboardHome.recentActivityTitle}
          emptyLabel={dict.dashboardHome.noActivity}
          locale={locale}
          timeZone={MOCK_COMPANY_TIMEZONE}
        />
      </div>
    </div>
  );
}
