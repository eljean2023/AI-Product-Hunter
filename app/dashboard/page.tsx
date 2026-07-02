import { Flame, Gauge, Sparkles, Users } from "lucide-react";
import { requireSession } from "../../lib/auth/session";
import { getLocale } from "../../lib/locale/cookie";
import { getDictionary } from "../../utils/languages";
import {
  getConversionTrend,
  getDashboardStats,
  getLeadsByDayChartData,
  getLeadsByScoreChartData,
  getRecentActivity,
} from "../../lib/leads/queries";
import { StatCard } from "./_components/stat-card";
import { LeadsByDayChart } from "./_components/leads-by-day-chart";
import { LeadsByScoreChart } from "./_components/leads-by-score-chart";
import { ConversionTrendChart } from "./_components/conversion-trend-chart";
import { RecentActivityTable } from "./_components/recent-activity-table";

export default async function DashboardOverviewPage() {
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;

  const [stats, leadsByDay, leadsByScore, conversionTrend, recentActivity] = await Promise.all([
    getDashboardStats(companyId),
    getLeadsByDayChartData(companyId),
    getLeadsByScoreChartData(companyId),
    getConversionTrend(companyId),
    getRecentActivity(companyId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.dashboardHome.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.dashboardHome.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={dict.dashboardHome.totalLeads} value={stats.totalLeads} icon={Users} />
        <StatCard label={dict.dashboardHome.hotLeads} value={stats.hotLeads} icon={Flame} accent />
        <StatCard label={dict.dashboardHome.averageLeadScore} value={stats.averageLeadScore} icon={Gauge} />
        <StatCard label={dict.dashboardHome.newLeadsToday} value={stats.newLeadsToday} icon={Sparkles} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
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
      </div>

      <ConversionTrendChart
        data={conversionTrend}
        title={dict.dashboardHome.conversionTrendChartTitle}
        emptyLabel={dict.dashboardHome.emptyStateTitle}
      />

      <RecentActivityTable
        items={recentActivity}
        title={dict.dashboardHome.recentActivityTitle}
        emptyLabel={dict.dashboardHome.noActivity}
        locale={locale}
      />
    </div>
  );
}
