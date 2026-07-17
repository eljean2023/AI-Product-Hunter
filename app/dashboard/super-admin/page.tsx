import { Building2, Flame, MessageSquareText, Ticket, Users } from "lucide-react";
import { requireSuperAdmin } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { prisma } from "../../../lib/prisma";
import {
  getGlobalAlertResponseSpeedMetrics,
  getGlobalCategoryOpportunityMatrix,
  getGlobalProductVolumeForecast,
  getPlatformSummary,
} from "../../../lib/products/global-analytics-queries";
import { getGlobalRecentActivity } from "../../../lib/products/queries";
import { StatCard } from "../_components/stat-card";
import { ProductVolumeForecastChart } from "../_components/product-volume-forecast-chart";
import { CategoryOpportunityMatrixChart } from "../_components/category-opportunity-matrix-chart";
import { AlertResponseSpeedChart } from "../_components/alert-response-speed-chart";
import { SuperAdminCompanyTable } from "./_components/super-admin-company-table";
import { SuperAdminActivityFeed } from "./_components/super-admin-activity-feed";

export default async function SuperAdminPage() {
  await requireSuperAdmin();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const [summary, productVolumeForecast, categoryOpportunity, responseSpeed, recentActivity, companies] = await Promise.all([
    getPlatformSummary(),
    getGlobalProductVolumeForecast(),
    getGlobalCategoryOpportunityMatrix(),
    getGlobalAlertResponseSpeedMetrics(),
    getGlobalRecentActivity(20),
    prisma.company.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { users: true, products: true } } },
    }),
  ]);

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
        <StatCard label={dict.superAdminPage.statTotalLeads} value={summary.totalProducts} icon={Ticket} />
        <StatCard label={dict.superAdminPage.statHotLeads} value={summary.highOpportunityProducts} icon={Flame} />
        <StatCard label={dict.superAdminPage.statNotificationsSent} value={summary.totalNotificationsSent} icon={MessageSquareText} />
      </div>

      <ProductVolumeForecastChart
        data={productVolumeForecast}
        title={dict.analyticsPage.leadVolumeForecastTitle}
        newProductsLabel={dict.analyticsPage.leadVolumeNewLeadsLabel}
        cumulativeLabel={dict.analyticsPage.leadVolumeCumulativeLabel}
        emptyLabel={dict.analyticsPage.emptyStateTitle}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryOpportunityMatrixChart
          data={categoryOpportunity}
          title={dict.analyticsPage.industryDominanceMatrixTitle}
          opportunityValueLabel={dict.analyticsPage.industryDominancePipelineValueLabel}
          emptyLabel={dict.analyticsPage.emptyStateTitle}
        />
        <AlertResponseSpeedChart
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
              productCount: company._count.products,
              createdAtLabel: dateFormatter.format(company.createdAt),
            }))}
          />
        </div>
        <SuperAdminActivityFeed dict={dict} activity={recentActivity} locale={locale} />
      </div>
    </div>
  );
}
