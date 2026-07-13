import { Flame, Gauge, Sparkles, Users } from "lucide-react";
import { getLocale } from "../../lib/locale/cookie";
import { getDictionary } from "../../utils/languages";
import { NICHE_LABEL_KEYS } from "../../lib/leads/constants";
import {
  getMockConversionTrend,
  getMockDashboardStats,
  getMockLeadsByDayChartData,
  getMockLeadsByIndustryChartData,
  getMockLeadsByScoreChartData,
  getMockRecentActivity,
  getMockTodaysFollowUps,
} from "../../lib/demo-sandbox/mock-data";
import { StatCard } from "../dashboard/_components/stat-card";
import { LeadsByDayChart } from "../dashboard/_components/leads-by-day-chart";
import { LeadsByScoreChart } from "../dashboard/_components/leads-by-score-chart";
import { LeadsByIndustryChart } from "../dashboard/_components/leads-by-industry-chart";
import { ConversionTrendChart } from "../dashboard/_components/conversion-trend-chart";
import { RecentActivityTable } from "../dashboard/_components/recent-activity-table";
import { TodaysFollowUps } from "../dashboard/_components/todays-followups";
import { MOCK_COMPANY_TIMEZONE } from "../../lib/demo-sandbox/constants";

export default async function DemoSandboxOverviewPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const stats = getMockDashboardStats();
  const leadsByDay = getMockLeadsByDayChartData();
  const leadsByScore = getMockLeadsByScoreChartData();
  const leadsByIndustry = getMockLeadsByIndustryChartData();
  const conversionTrend = getMockConversionTrend();
  const recentActivity = getMockRecentActivity();
  const todaysFollowUps = getMockTodaysFollowUps();

  const translatedIndustryData = leadsByIndustry.map((point) => {
    const labelKey = NICHE_LABEL_KEYS[point.industry];
    return { industry: labelKey ? dict.form.nicheOptions[labelKey] : point.industry, count: point.count };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.dashboardHome.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.dashboardHome.subtitle}</p>
      </div>

      <TodaysFollowUps
        items={todaysFollowUps}
        dict={dict}
        locale={locale}
        timeZone={MOCK_COMPANY_TIMEZONE}
        basePath="/demo-sandbox"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={dict.dashboardHome.totalLeads} value={stats.totalLeads} icon={Users} />
        <StatCard label={dict.dashboardHome.hotLeads} value={stats.hotLeads} icon={Flame} accent />
        <div data-tour-id="tour-ai-lead-scoring">
          <StatCard label={dict.dashboardHome.averageLeadScore} value={stats.averageLeadScore} icon={Gauge} />
        </div>
        <StatCard label={dict.dashboardHome.newLeadsToday} value={stats.newLeadsToday} icon={Sparkles} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <LeadsByDayChart
          data={leadsByDay}
          title={dict.dashboardHome.leadsByDayChartTitle}
          emptyLabel={dict.dashboardHome.emptyStateTitle}
        />
        <LeadsByScoreChart
          data={leadsByScore}
          title={dict.dashboardHome.leadsByScoreChartTitle}
          emptyLabel={dict.dashboardHome.emptyStateTitle}
        />
        <LeadsByIndustryChart
          data={translatedIndustryData}
          title={dict.dashboardHome.leadsByIndustryChartTitle}
          emptyLabel={dict.dashboardHome.emptyStateTitle}
        />
      </div>

      <ConversionTrendChart
        data={conversionTrend}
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
