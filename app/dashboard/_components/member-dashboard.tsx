import { AlertTriangle, CalendarClock, Flame, Package } from "lucide-react";
import { AIGuide } from "../../../components/ai-guide/ai-guide";
import { getDictionary, type Locale } from "../../../utils/languages";
import { getMemberDashboardSummary, getMemberTasks, getProductsPage } from "../../../lib/products/queries";
import { StatCard } from "./stat-card";
import { MemberTasksCard } from "./member-tasks-card";
import { MemberProductsPreview } from "./member-products-preview";

const PRODUCTS_PREVIEW_COUNT = 5;

export async function MemberDashboard({
  companyId,
  userId,
  locale,
  timeZone,
}: {
  companyId: string;
  userId: string;
  locale: Locale;
  timeZone: string;
}) {
  const dict = getDictionary(locale);

  const [summary, tasks, productsPreview] = await Promise.all([
    getMemberDashboardSummary(companyId, userId, timeZone),
    getMemberTasks(companyId, userId),
    getProductsPage(companyId, { pageSize: PRODUCTS_PREVIEW_COUNT, sortField: "createdAt", sortDirection: "desc" }, userId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.dashboardHome.memberTitle}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.dashboardHome.memberSubtitle}</p>
      </div>

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.dashboard} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {dict.dashboardHome.todaysSummaryTitle}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={dict.dashboardHome.assignedLeads} value={summary.productsAnalyzed} icon={Package} />
          <StatCard label={dict.dashboardHome.followUpsTodayLabel} value={summary.reviewsToday} icon={CalendarClock} />
          <StatCard label={dict.dashboardHome.overdueLabel} value={summary.overdue} icon={AlertTriangle} accent={summary.overdue > 0} />
          <StatCard label={dict.dashboardHome.hotLeads} value={summary.highOpportunity} icon={Flame} />
        </div>
      </section>

      <MemberTasksCard tasks={tasks} dict={dict} locale={locale} timeZone={timeZone} />

      <MemberProductsPreview products={productsPreview.products} dict={dict} />
    </div>
  );
}
