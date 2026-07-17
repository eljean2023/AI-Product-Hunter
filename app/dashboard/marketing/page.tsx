import { requireAdminOrTrialView } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { isTrialActive } from "../../../lib/subscriptions/trial";
import { getEmailDailyLimitForPlan, TRIAL_EMAIL_DAILY_LIMIT } from "../../../lib/subscriptions/email-limits";
import { getEmailUsageToday } from "../../../lib/marketing/send-bulk-email";
import {
  ensurePlatformTemplatesSeeded,
  ensureCompanyTemplates,
  getTemplatesForViewer,
  getRecentActivity,
  getEmailUsageForRange,
  getEmailLogsPage,
} from "../../../lib/marketing/templates";
import { BarChart3, Clock, Gauge, Mail, Percent, Send } from "lucide-react";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { PageHeader } from "../_components/page-header";
import { ExecutiveSummarySection } from "../_components/executive-summary-section";
import { DashboardSection } from "../_components/dashboard-section";
import { StatCard } from "../_components/stat-card";
import { EmailSenderForm } from "./_components/email-sender-form";
import { StatsOverview, type MarketingOverviewStats } from "./_components/stats-overview";
import { RecentActivity } from "./_components/recent-activity";
import { EmailHistory } from "./_components/email-history";
import { StatisticsSection } from "./_components/statistics-section";

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export default async function MarketingCenterPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { session } = await requireAdminOrTrialView();
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const companyId = session.user.companyId;
  const isSuperAdmin = session.user.role === "SUPER_ADMIN";

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { subscriptionPlanCode: true, subscriptionStatus: true, trialEndsAt: true },
  });
  const trialActive = company ? isTrialActive(company) : false;
  const limit = trialActive ? TRIAL_EMAIL_DAILY_LIMIT : getEmailDailyLimitForPlan(company?.subscriptionPlanCode ?? "FREE");

  await ensurePlatformTemplatesSeeded();
  if (!isSuperAdmin) {
    await ensureCompanyTemplates(companyId);
  }

  const [usage, templates, recentActivity, monthUsage, emailLogsPage] = await Promise.all([
    getEmailUsageToday(companyId, limit),
    getTemplatesForViewer({ role: session.user.role, companyId }),
    getRecentActivity(companyId),
    getEmailUsageForRange(companyId, startOfMonth(new Date())),
    getEmailLogsPage(companyId, page),
  ]);

  const totalThisMonth = monthUsage.sent + monthUsage.failed;
  const stats: MarketingOverviewStats = {
    templatesCreated: templates.length,
    sentToday: usage.count,
    sentThisMonth: totalThisMonth,
    successful: monthUsage.sent,
    failed: monthUsage.failed,
    successRate: totalThisMonth > 0 ? Math.round((monthUsage.sent / totalThisMonth) * 100) : 0,
    dailyRemaining: usage.remaining,
  };

  return (
    <div className="max-w-5xl space-y-8">
      <PageHeader eyebrow={dict.nav.sectionCompany} title={dict.marketingCenter.pageTitle} subtitle={dict.marketingCenter.pageSubtitle} />

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.marketingCenter} />

      <ExecutiveSummarySection title="Executive Summary">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label={dict.marketingCenter.overview.emailsSentToday} value={stats.sentToday} icon={Send} accent />
          <StatCard label={dict.marketingCenter.overview.successRate} value={`${stats.successRate}%`} icon={Percent} />
          <StatCard
            label={dict.marketingCenter.overview.dailyRemaining}
            value={stats.dailyRemaining === null ? dict.marketingCenter.overview.unlimited : stats.dailyRemaining}
            icon={Gauge}
          />
        </div>
      </ExecutiveSummarySection>

      {/* Campaigns (compose/send bulk email) is a Super Admin-only capability — enforced
          again server-side in actions.ts, this just keeps a regular Admin from ever seeing
          this section. History/Statistics stay available to Admins since those are read-only. */}
      {isSuperAdmin && (
        <DashboardSection icon={<Mail className="h-4 w-4" />} sectionLabel={dict.marketingCenter.tabs.compose}>
          <EmailSenderForm usage={usage} templates={templates} dict={dict} />
        </DashboardSection>
      )}

      <DashboardSection icon={<Clock className="h-4 w-4" />} sectionLabel={dict.marketingCenter.tabs.history}>
        <RecentActivity activity={recentActivity} dict={dict} />
        <EmailHistory result={emailLogsPage} searchParams={{ page: pageParam }} dict={dict} />
      </DashboardSection>

      <DashboardSection icon={<BarChart3 className="h-4 w-4" />} sectionLabel={dict.marketingCenter.tabs.statistics}>
        <StatsOverview stats={stats} dict={dict} />
        <StatisticsSection templates={templates} dict={dict} />
      </DashboardSection>
    </div>
  );
}
