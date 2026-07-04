import { Smartphone, Tablet, Timer, Zap } from "lucide-react";
import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { NICHE_LABEL_KEYS } from "../../../lib/leads/constants";
import {
  getAgentResponseSpeedMetrics,
  getIndustryPipelineMatrix,
  getLeadVolumeForecast,
  getPushSubscriptionStats,
} from "../../../lib/leads/analytics-queries";
import { StatCard } from "../_components/stat-card";
import { LeadVolumeForecastChart } from "../_components/lead-volume-forecast-chart";
import { IndustryDominanceMatrixChart } from "../_components/industry-dominance-matrix-chart";
import { AgentResponseSpeedChart } from "../_components/agent-response-speed-chart";

export default async function AnalyticsPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;

  const [leadVolumeForecast, industryPipeline, responseSpeed, pushStats] = await Promise.all([
    getLeadVolumeForecast(companyId),
    getIndustryPipelineMatrix(companyId),
    getAgentResponseSpeedMetrics(companyId),
    getPushSubscriptionStats(companyId),
  ]);

  const translatedIndustryPipeline = industryPipeline.map((point) => {
    const labelKey = NICHE_LABEL_KEYS[point.industry];
    return { industry: labelKey ? dict.form.nicheOptions[labelKey] : point.industry, pipelineValue: point.pipelineValue };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.analyticsPage.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.analyticsPage.subtitle}</p>
      </div>

      {isTrialLimited && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
          You&apos;re viewing sample data. Upgrade to Starter to see real analytics from your own leads.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={dict.analyticsPage.statActivePushDevices} value={pushStats.totalActive} icon={Zap} accent />
        <StatCard label={dict.analyticsPage.statIosDevices} value={pushStats.iosActive} icon={Smartphone} />
        <StatCard label={dict.analyticsPage.statAndroidDevices} value={pushStats.androidActive} icon={Tablet} />
        <StatCard label={dict.analyticsPage.statAvgResponseTime} value={responseSpeed.averageSeconds} icon={Timer} />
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
    </div>
  );
}
