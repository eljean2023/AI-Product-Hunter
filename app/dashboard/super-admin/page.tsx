import { Building2, Flame, MessageSquareText, Ticket, Users } from "lucide-react";
import { requireSuperAdmin } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { NICHE_LABEL_KEYS } from "../../../lib/leads/constants";
import { prisma } from "../../../lib/prisma";
import {
  getGlobalAgentResponseSpeedMetrics,
  getGlobalIndustryPipelineMatrix,
  getGlobalLeadVolumeForecast,
  getPlatformSummary,
} from "../../../lib/leads/global-analytics-queries";
import { getGlobalRecentActivity } from "../../../lib/leads/queries";
import { StatCard } from "../_components/stat-card";
import { LeadVolumeForecastChart } from "../_components/lead-volume-forecast-chart";
import { IndustryDominanceMatrixChart } from "../_components/industry-dominance-matrix-chart";
import { AgentResponseSpeedChart } from "../_components/agent-response-speed-chart";
import { SuperAdminCompanyTable } from "./_components/super-admin-company-table";
import { SuperAdminActivityFeed } from "./_components/super-admin-activity-feed";

export default async function SuperAdminPage() {
  await requireSuperAdmin();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const [summary, leadVolumeForecast, industryPipeline, responseSpeed, recentActivity, companies] = await Promise.all([
    getPlatformSummary(),
    getGlobalLeadVolumeForecast(),
    getGlobalIndustryPipelineMatrix(),
    getGlobalAgentResponseSpeedMetrics(),
    getGlobalRecentActivity(20),
    prisma.company.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { users: true, leads: true } } },
    }),
  ]);

  const translatedIndustryPipeline = industryPipeline.map((point) => {
    const labelKey = NICHE_LABEL_KEYS[point.industry];
    return { industry: labelKey ? dict.form.nicheOptions[labelKey] : point.industry, pipelineValue: point.pipelineValue };
  });

  const dateFormatter = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", {
    dateStyle: "medium",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {dict.superAdminPage.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.superAdminPage.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label={dict.superAdminPage.statTotalCompanies} value={summary.totalCompanies} icon={Building2} accent />
        <StatCard label={dict.superAdminPage.statTotalUsers} value={summary.totalUsers} icon={Users} />
        <StatCard label={dict.superAdminPage.statTotalLeads} value={summary.totalLeads} icon={Ticket} />
        <StatCard label={dict.superAdminPage.statHotLeads} value={summary.hotLeads} icon={Flame} />
        <StatCard label={dict.superAdminPage.statNotificationsSent} value={summary.totalNotificationsSent} icon={MessageSquareText} />
      </div>

      <LeadVolumeForecastChart
        data={leadVolumeForecast}
        title={dict.analyticsPage.leadVolumeForecastTitle}
        newLeadsLabel={dict.analyticsPage.leadVolumeNewLeadsLabel}
        cumulativeLabel={dict.analyticsPage.leadVolumeCumulativeLabel}
        emptyLabel={dict.analyticsPage.emptyStateTitle}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <IndustryDominanceMatrixChart
          data={translatedIndustryPipeline}
          title={dict.analyticsPage.industryDominanceMatrixTitle}
          pipelineValueLabel={dict.analyticsPage.industryDominancePipelineValueLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
        <AgentResponseSpeedChart
          data={responseSpeed.buckets}
          title={dict.analyticsPage.agentResponseSpeedTitle}
          averageSeconds={responseSpeed.averageSeconds}
          averageLabel={dict.analyticsPage.agentResponseSpeedAverageLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div data-tour-id="tour-companies">
          <SuperAdminCompanyTable
            dict={dict}
            companies={companies.map((company) => ({
              id: company.id,
              name: company.name,
              userCount: company._count.users,
              leadCount: company._count.leads,
              createdAtLabel: dateFormatter.format(company.createdAt),
            }))}
          />
        </div>
        <SuperAdminActivityFeed dict={dict} activity={recentActivity} locale={locale} />
      </div>
    </div>
  );
}
