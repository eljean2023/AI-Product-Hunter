import Link from "next/link";
import { Lock, Smartphone, Tablet, Timer, Zap } from "lucide-react";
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
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { ExecutiveSummarySection } from "../_components/executive-summary-section";
import { DashboardSection } from "../_components/dashboard-section";
import { StatCard } from "../_components/stat-card";
import { LeadVolumeForecastChart } from "../_components/lead-volume-forecast-chart";
import { IndustryDominanceMatrixChart } from "../_components/industry-dominance-matrix-chart";
import { AgentResponseSpeedChart } from "../_components/agent-response-speed-chart";

export default async function AnalyticsPage() {
  const { session, isTrialLimited } = await requireAdminOrTrialView();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.analyticsPage.title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.analyticsPage.subtitle}</p>
      </div>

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
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">Your trial has ended.</p>
      <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400">
        Upgrade to Starter to keep seeing analytics from your own leads.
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
    <>
      <ExecutiveSummarySection title="Executive Summary">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={dict.analyticsPage.statActivePushDevices} value={pushStats.totalActive} icon={Zap} accent />
          <StatCard label={dict.analyticsPage.statIosDevices} value={pushStats.iosActive} icon={Smartphone} />
          <StatCard label={dict.analyticsPage.statAndroidDevices} value={pushStats.androidActive} icon={Tablet} />
          <StatCard label={dict.analyticsPage.statAvgResponseTime} value={responseSpeed.averageSeconds} icon={Timer} />
        </div>
      </ExecutiveSummarySection>

      <DashboardSection icon="📈" sectionLabel={dict.analyticsPage.leadVolumeForecastTitle}>
        <LeadVolumeForecastChart
          data={leadVolumeForecast}
          title={dict.analyticsPage.leadVolumeForecastTitle}
          newLeadsLabel={dict.analyticsPage.leadVolumeNewLeadsLabel}
          cumulativeLabel={dict.analyticsPage.leadVolumeCumulativeLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
      </DashboardSection>

      <DashboardSection icon="🏭" sectionLabel={dict.analyticsPage.industryDominanceMatrixTitle}>
        <IndustryDominanceMatrixChart
          data={translatedIndustryPipeline}
          title={dict.analyticsPage.industryDominanceMatrixTitle}
          pipelineValueLabel={dict.analyticsPage.industryDominancePipelineValueLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
      </DashboardSection>

      <DashboardSection icon="⚡" sectionLabel={dict.analyticsPage.agentResponseSpeedTitle}>
        <AgentResponseSpeedChart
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
