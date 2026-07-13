import { Flame, Gauge, Sparkles, UserCheck, UserX, Users } from "lucide-react";
import { requireSession } from "../../lib/auth/session";
import { prisma } from "../../lib/prisma";
import { getLocale } from "../../lib/locale/cookie";
import { getDictionary } from "../../utils/languages";
import { NICHE_LABEL_KEYS } from "../../lib/leads/constants";
import {
  getConversionTrend,
  getDashboardStats,
  getLeadsByDayChartData,
  getLeadsByIndustryChartData,
  getLeadsByScoreChartData,
  getLeadsPerMember,
  getLeadUsage,
  getRecentActivity,
  getTodaysFollowUps,
} from "../../lib/leads/queries";
import { getCompanyFeatureFlags } from "../../lib/subscriptions/features";
import { isTrialActive } from "../../lib/subscriptions/trial";
import { Card } from "../../components/ui/card";
import { AIGuide } from "../../components/ai-guide/ai-guide";
import { StatCard } from "./_components/stat-card";
import { LeadUsageMeter } from "./_components/lead-usage-meter";
import { LeadsByDayChart } from "./_components/leads-by-day-chart";
import { LeadsByScoreChart } from "./_components/leads-by-score-chart";
import { LeadsByIndustryChart } from "./_components/leads-by-industry-chart";
import { ConversionTrendChart } from "./_components/conversion-trend-chart";
import { RecentActivityTable } from "./_components/recent-activity-table";
import { TodaysFollowUps } from "./_components/todays-followups";

export default async function DashboardOverviewPage() {
  const session = await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;
  // Members (plain USER role) only see their own activity here — the full cross-team feed is
  // an admin-only view on the Team page (app/dashboard/team/page.tsx).
  const isAdminRole = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN" || session.user.role === "DEMO";

  const companyRecord = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true, timezone: true },
  });
  const companyTimezone = companyRecord?.timezone ?? "UTC";

  const viewerUserId = isAdminRole ? undefined : session.user.id;

  const [stats, leadsByDay, leadsByScore, leadsByIndustry, conversionTrend, recentActivity, todaysFollowUps, flags, leadsPerMember] =
    await Promise.all([
      getDashboardStats(companyId, companyTimezone, viewerUserId),
      getLeadsByDayChartData(companyId, companyTimezone, viewerUserId),
      getLeadsByScoreChartData(companyId, viewerUserId),
      getLeadsByIndustryChartData(companyId, viewerUserId),
      getConversionTrend(companyId, companyTimezone, viewerUserId),
      getRecentActivity(companyId, 10, viewerUserId),
      getTodaysFollowUps(companyId, companyTimezone, viewerUserId),
      getCompanyFeatureFlags(companyId),
      isAdminRole ? getLeadsPerMember(companyId) : Promise.resolve([]),
    ]);
  const isTrialLimited = !flags.leadManagement;
  const usage = await getLeadUsage(
    companyId,
    companyRecord?.subscriptionPlanCode ?? "FREE",
    companyRecord ? isTrialActive(companyRecord) : false,
  );

  const translatedIndustryData = leadsByIndustry.map((point) => {
    const labelKey = NICHE_LABEL_KEYS[point.industry];
    return { industry: labelKey ? dict.form.nicheOptions[labelKey] : point.industry, count: point.count };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.dashboardHome.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.dashboardHome.subtitle}</p>
        </div>
        <div className="shrink-0 pt-1">
          <LeadUsageMeter usage={usage} />
        </div>
      </div>

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.dashboard} />

      {isTrialLimited && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          Your trial has ended. Upgrade to Starter to keep using your real dashboard.
        </p>
      )}

      <TodaysFollowUps items={todaysFollowUps} dict={dict} locale={locale} timeZone={companyTimezone} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={dict.dashboardHome.totalLeads} value={stats.totalLeads} icon={Users} />
        <StatCard label={dict.dashboardHome.hotLeads} value={stats.hotLeads} icon={Flame} accent />
        <div data-tour-id="tour-ai-lead-scoring">
          <StatCard label={dict.dashboardHome.averageLeadScore} value={stats.averageLeadScore} icon={Gauge} />
        </div>
        <StatCard label={dict.dashboardHome.newLeadsToday} value={stats.newLeadsToday} icon={Sparkles} />
      </div>

      {isAdminRole && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard label={dict.dashboardHome.assignedLeads} value={stats.assignedLeads} icon={UserCheck} />
          <StatCard label={dict.dashboardHome.unassignedLeads} value={stats.unassignedLeads} icon={UserX} />
        </div>
      )}

      {isAdminRole && (
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-200">{dict.dashboardHome.leadsPerMemberTitle}</h3>
          {leadsPerMember.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-600">{dict.dashboardHome.leadsPerMemberEmpty}</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {leadsPerMember.map((entry) => (
                <li key={entry.userId} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-slate-800 dark:text-slate-200">{entry.name}</span>
                  <span className="font-medium text-slate-600 dark:text-slate-400">{entry.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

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
          timeZone={companyTimezone}
        />
      </div>
    </div>
  );
}
