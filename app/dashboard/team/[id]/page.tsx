import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Flame,
  Handshake,
  LogIn,
  NotebookPen,
  Percent,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { requireAdminOrTrialView } from "../../../../lib/auth/session";
import { getLocale } from "../../../../lib/locale/cookie";
import { getDictionary } from "../../../../utils/languages";
import { prisma } from "../../../../lib/prisma";
import { getMemberActivity, STRONG_OPPORTUNITY_THRESHOLD } from "../../../../lib/products/queries";
import { formatInTimeZone } from "../../../../lib/datetime/timezone";
import { ActivityType, EvaluationStatus } from "../../../../generated/prisma/client";
import { Card } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { StatCard } from "../../_components/stat-card";
import { RecentActivityTable } from "../../_components/recent-activity-table";

export default async function TeamMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session } = await requireAdminOrTrialView();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const [member, company] = await Promise.all([
    prisma.teamMember.findFirst({
      where: { id, companyId: session.user.companyId },
      include: { user: { select: { id: true, name: true, mustChangePassword: true, deactivatedAt: true } } },
    }),
    prisma.company.findUnique({ where: { id: session.user.companyId }, select: { timezone: true } }),
  ]);
  if (!member || !member.user) notFound();

  const userId = member.user.id;
  const companyId = session.user.companyId;
  const companyTimezone = company?.timezone ?? "UTC";
  const countedTypes = [
    ActivityType.PRODUCT_STATUS_CHANGED,
    ActivityType.NOTE_ADDED,
    ActivityType.PRODUCT_VALIDATED,
    ActivityType.PRODUCT_REJECTED,
  ];

  const [activityCounts, lastLogin, memberActivity, productsAnalyzed, validatedProducts, rejectedProducts, reviewsDue, highOpportunity, researching] =
    await Promise.all([
      prisma.activityLog.groupBy({
        by: ["type"],
        where: { companyId, userId, type: { in: countedTypes } },
        _count: true,
      }),
      prisma.activityLog.findFirst({
        where: { companyId, userId, type: ActivityType.USER_LOGIN },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      getMemberActivity(companyId, userId, 20),
      prisma.product.count({ where: { companyId, createdById: userId } }),
      prisma.product.count({ where: { companyId, createdById: userId, evaluationStatus: EvaluationStatus.VALIDATED } }),
      prisma.product.count({ where: { companyId, createdById: userId, evaluationStatus: EvaluationStatus.REJECTED } }),
      prisma.product.count({ where: { companyId, createdById: userId, reviewAt: { lte: new Date() } } }),
      prisma.product.count({ where: { companyId, createdById: userId, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } } }),
      prisma.product.count({ where: { companyId, createdById: userId, evaluationStatus: EvaluationStatus.RESEARCHING } }),
    ]);

  const countByType = Object.fromEntries(activityCounts.map((entry) => [entry.type, entry._count])) as Partial<
    Record<ActivityType, number>
  >;
  const conversionRate = productsAnalyzed > 0 ? Math.round((validatedProducts / productsAnalyzed) * 100) : 0;

  const statusLabel = member.user.deactivatedAt
    ? dict.teamSettings.statusDeactivated
    : member.user.mustChangePassword
      ? dict.teamSettings.statusPendingPasswordChange
      : dict.teamSettings.statusActive;
  const statusVariant = member.user.deactivatedAt ? "neutral" : member.user.mustChangePassword ? "warning" : "success";
  const roleLabel = member.role === "ADMIN" ? dict.teamSettings.roleAdmin : dict.teamSettings.roleUser;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/team"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.teamMemberDetail.backLink}
      </Link>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{member.user.name}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{member.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info">{roleLabel}</Badge>
          <Badge variant={statusVariant}>{statusLabel}</Badge>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label={dict.teamMemberDetail.statsLeadsUpdated} value={countByType[ActivityType.PRODUCT_STATUS_CHANGED] ?? 0} icon={RefreshCw} />
        <StatCard label={dict.teamMemberDetail.statsNotesAdded} value={countByType[ActivityType.NOTE_ADDED] ?? 0} icon={NotebookPen} />
        <StatCard
          label={dict.teamMemberDetail.statsSalesStatusChanges}
          value={(countByType[ActivityType.PRODUCT_VALIDATED] ?? 0) + (countByType[ActivityType.PRODUCT_REJECTED] ?? 0)}
          icon={ClipboardList}
        />
        <StatCard
          label={dict.teamMemberDetail.statsFollowUpsScheduled}
          value={reviewsDue}
          icon={CalendarClock}
        />
        <StatCard
          label={dict.teamMemberDetail.statsLastLogin}
          value={
            lastLogin
              ? formatInTimeZone(lastLogin.createdAt, companyTimezone, locale, { dateStyle: "medium", timeStyle: "short" })
              : dict.teamMemberDetail.never
          }
          icon={LogIn}
        />
        <StatCard
          label={dict.teamMemberDetail.statsLastActivity}
          value={
            memberActivity[0]
              ? formatInTimeZone(memberActivity[0].createdAt, companyTimezone, locale, { dateStyle: "medium", timeStyle: "short" })
              : dict.teamMemberDetail.never
          }
          icon={CalendarClock}
        />
      </div>

      <Card className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dict.teamMemberDetail.futureReadyTitle}</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{dict.teamMemberDetail.futureReadyNotice}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label={dict.teamMemberDetail.statsAssignedLeads} value={productsAnalyzed} icon={ClipboardList} />
          <StatCard label={dict.teamMemberDetail.statsHotLeads} value={highOpportunity} icon={Flame} accent />
          <StatCard label={dict.teamMemberDetail.statsNegotiating} value={researching} icon={Handshake} />
          <StatCard label={dict.teamMemberDetail.statsWonLeads} value={validatedProducts} icon={CheckCircle2} />
          <StatCard label={dict.teamMemberDetail.statsLostLeads} value={rejectedProducts} icon={XCircle} />
          <StatCard label={dict.teamMemberDetail.statsFollowUpsDue} value={reviewsDue} icon={CalendarClock} />
          <StatCard label={dict.teamMemberDetail.statsConversionRate} value={`${conversionRate}%`} icon={Percent} />
        </div>
      </Card>

      <RecentActivityTable
        items={memberActivity}
        title={dict.teamMemberDetail.activityTitle}
        emptyLabel={dict.teamMemberDetail.activityEmptyState}
        locale={locale}
        timeZone={companyTimezone}
      />
    </div>
  );
}
