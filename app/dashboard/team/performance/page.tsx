import Link from "next/link";
import { AlertTriangle, ArrowLeft, BarChart3, Calendar, ClipboardList, Flame, Trophy, UserCheck, UsersRound } from "lucide-react";
import { requireAdminOrTrialView } from "../../../../lib/auth/session";
import { getLocale } from "../../../../lib/locale/cookie";
import { getDictionary } from "../../../../utils/languages";
import { prisma } from "../../../../lib/prisma";
import {
  getProductsNeedingAttention,
  getTeamActivityFeed,
  getTeamPerformanceByMember,
  getTeamPerformanceOverview,
  getTeamWeeklyActivityCounts,
} from "../../../../lib/products/queries";
import { TEAM_ACTIVITY_TYPES } from "../../../../lib/products/constants";
import {
  getTimeZoneOffsetMinutes,
  startOfDayInTimeZone,
  startOfMonthInTimeZone,
  startOfWeekInTimeZone,
} from "../../../../lib/datetime/timezone";
import { ActivityType } from "../../../../generated/prisma/client";
import { AIGuide } from "../../../../components/ai-guide/ai-guide";
import { Badge } from "../../../../components/ui/badge";
import { StatCard, MiniStatRow } from "../../_components/stat-card";
import { PageHeader } from "../../_components/page-header";
import { Pagination } from "../../products/_components/pagination";
import { TeamPerformanceTable } from "./_components/team-performance-table";
import { TeamPerformanceFilters, type PerformanceRange } from "./_components/team-performance-filters";
import { TeamActivityTimeline } from "./_components/team-activity-timeline";
import { TeamTopPerformers } from "./_components/team-top-performers";
import { TeamNeedsAttention } from "./_components/team-needs-attention";
import { PerformanceSection } from "./_components/performance-section";

const SECTION_HEADING_CLASS = "text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-50";

interface TeamPerformanceSearchParams {
  range?: string;
  from?: string;
  to?: string;
  member?: string;
  type?: string;
  page?: string;
  [key: string]: string | undefined;
}

const VALID_RANGES = new Set<string>(["today", "yesterday", "week", "month", "custom"]);
const VALID_ACTIVITY_TYPES = new Set<string>(TEAM_ACTIVITY_TYPES as readonly string[]);

// Parses a "YYYY-MM-DD" <input type="date"> value into the UTC instant of that calendar
// day's local midnight IN `timeZone` — same offset-shift technique as startOfDayInTimeZone,
// but starting from explicit Y/M/D digits (the custom-range filter's input) instead of
// deriving them from an existing instant.
function localDateStringToUtcInstant(dateString: string, timeZone: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!match) return undefined;
  const [, yearStr, monthStr, dayStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const roughUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const offsetMinutes = getTimeZoneOffsetMinutes(roughUtc, timeZone);
  const localMidnightAsUtcDigits = Date.UTC(year, month - 1, day, 0, 0, 0);
  return new Date(localMidnightAsUtcDigits - offsetMinutes * 60000);
}

function resolveActivityRange(
  range: PerformanceRange,
  timeZone: string,
  customFrom?: string,
  customTo?: string,
): { from?: Date; to?: Date } {
  const now = new Date();
  const todayStart = startOfDayInTimeZone(now, timeZone);

  switch (range) {
    case "today": {
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setUTCDate(tomorrowStart.getUTCDate() + 1);
      return { from: todayStart, to: tomorrowStart };
    }
    case "yesterday": {
      const yesterdayStart = new Date(todayStart);
      yesterdayStart.setUTCDate(yesterdayStart.getUTCDate() - 1);
      return { from: yesterdayStart, to: todayStart };
    }
    case "week":
      return { from: startOfWeekInTimeZone(now, timeZone) };
    case "month":
      return { from: startOfMonthInTimeZone(now, timeZone) };
    case "custom": {
      const from = customFrom ? localDateStringToUtcInstant(customFrom, timeZone) : undefined;
      let to = customTo ? localDateStringToUtcInstant(customTo, timeZone) : undefined;
      if (to) {
        // The "to" date is inclusive of the whole selected day.
        to = new Date(to);
        to.setUTCDate(to.getUTCDate() + 1);
      }
      return { from, to };
    }
    default:
      return {};
  }
}

export default async function TeamPerformancePage({
  searchParams,
}: {
  searchParams: Promise<TeamPerformanceSearchParams>;
}) {
  const params = await searchParams;
  const { session } = await requireAdminOrTrialView();
  const companyId = session.user.companyId;
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const range: PerformanceRange = params.range && VALID_RANGES.has(params.range) ? (params.range as PerformanceRange) : "today";
  const activityType =
    params.type && VALID_ACTIVITY_TYPES.has(params.type) ? (params.type as ActivityType) : undefined;
  const page = params.page ? Math.max(1, Number.parseInt(params.page, 10) || 1) : 1;

  const [company, allTeamMembers, byMember] = await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, select: { timezone: true } }),
    prisma.teamMember.findMany({ where: { companyId }, select: { id: true, userId: true, status: true } }),
    getTeamPerformanceByMember(companyId),
  ]);
  const companyTimezone = company?.timezone ?? "UTC";

  const { from, to } = resolveActivityRange(range, companyTimezone, params.from, params.to);
  const memberIds = new Set(byMember.map((row) => row.userId));
  const memberId = params.member && memberIds.has(params.member) ? params.member : undefined;

  const now = new Date();
  const todayStart = startOfDayInTimeZone(now, companyTimezone);
  const weekStart = startOfWeekInTimeZone(now, companyTimezone);

  const [resolvedOverview, activityFeed, weeklyActivity, needsAttention] = await Promise.all([
    getTeamPerformanceOverview(companyId, companyTimezone),
    getTeamActivityFeed(companyId, { from, to, memberId, activityType }, page),
    getTeamWeeklyActivityCounts(companyId, byMember.map((row) => row.userId), weekStart),
    getProductsNeedingAttention(companyId),
  ]);

  const teamMemberIdByUserId = Object.fromEntries(
    allTeamMembers.filter((member) => member.userId !== null).map((member) => [member.userId as string, member.id]),
  );
  const totalMembers = allTeamMembers.length;
  const activeMembers = allTeamMembers.filter((member) => member.status === "ACTIVE").length;

  const rowsWithActivity = byMember.map((row) => ({
    ...row,
    activeToday: row.lastActivityAt !== null && row.lastActivityAt.getTime() >= todayStart.getTime(),
  }));
  const activeTodayCount = rowsWithActivity.filter((row) => row.activeToday).length;
  const noActivityMembers = rowsWithActivity.filter((row) => !row.activeToday).map((row) => row.name);
  const needsAttentionCount =
    needsAttention.overdueReviews.length + needsAttention.highOpportunityUnstarted.length + noActivityMembers.length;

  const weeklyActivityByUserId = new Map(weeklyActivity.map((row) => [row.userId, row.weeklyActivityCount]));
  const topPerformerRows = byMember.map((row) => ({
    userId: row.userId,
    name: row.name,
    weeklyActivityCount: weeklyActivityByUserId.get(row.userId) ?? 0,
  }));

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/team"
        className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-emerald-500 dark:text-stone-400 dark:hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        {dict.teamPerformance.backLink}
      </Link>

      <PageHeader eyebrow={dict.nav.sectionTeamManagement} title={dict.teamPerformance.title} subtitle={dict.teamPerformance.subtitle} />

      <AIGuide labels={dict.aiGuide.common} content={dict.aiGuide.teamPerformance} />

      <section className="space-y-4">
        <h2 className={SECTION_HEADING_CLASS}>{dict.teamPerformance.sectionSnapshotTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={dict.teamPerformance.overviewTotalMembers} value={totalMembers} icon={UsersRound} />
          <StatCard label={dict.teamPerformance.overviewActiveMembers} value={activeMembers} icon={UserCheck} accent />
          <StatCard label={dict.teamPerformance.overviewAssignedLeads} value={resolvedOverview.productsAnalyzed} icon={ClipboardList} />
          <StatCard label={dict.teamPerformance.overviewHotLeads} value={resolvedOverview.highOpportunity} icon={Flame} accent />
        </div>
        <MiniStatRow
          items={[
            { label: dict.teamPerformance.overviewActiveToday, value: activeTodayCount },
            { label: dict.teamPerformance.overviewNoActivityToday, value: noActivityMembers.length },
            { label: dict.teamPerformance.overviewNegotiating, value: resolvedOverview.researching },
            { label: dict.teamPerformance.overviewWon, value: resolvedOverview.validated },
            { label: dict.teamPerformance.overviewLost, value: resolvedOverview.rejected },
            { label: dict.teamPerformance.overviewFollowUpsToday, value: resolvedOverview.reviewsToday },
            { label: dict.teamPerformance.overviewFollowUpsOverdue, value: resolvedOverview.reviewsOverdue },
          ]}
        />
      </section>

      <PerformanceSection icon={<Trophy className="h-4 w-4" />} sectionLabel={dict.teamPerformance.sectionLeaderboardTitle}>
        <TeamTopPerformers rows={topPerformerRows} dict={dict} />
      </PerformanceSection>

      <PerformanceSection icon={<BarChart3 className="h-4 w-4" />} sectionLabel={dict.teamPerformance.tableTitle}>
        <TeamPerformanceTable rows={rowsWithActivity} dict={dict} locale={locale} timeZone={companyTimezone} />
      </PerformanceSection>

      <PerformanceSection
        icon={<AlertTriangle className="h-4 w-4" />}
        sectionLabel={dict.teamPerformance.sectionNeedsAttentionTitle}
        badge={<Badge variant={needsAttentionCount > 0 ? "warning" : "neutral"}>{needsAttentionCount}</Badge>}
      >
        <TeamNeedsAttention
          overdueFollowUps={needsAttention.overdueReviews}
          unassignedHotLeads={needsAttention.highOpportunityUnstarted}
          noActivityMembers={noActivityMembers}
          dict={dict}
          locale={locale}
          timeZone={companyTimezone}
        />
      </PerformanceSection>

      <PerformanceSection icon={<Calendar className="h-4 w-4" />} sectionLabel={dict.teamPerformance.timelineTitle}>
        <TeamPerformanceFilters dict={dict} members={byMember.map((row) => ({ id: row.userId, name: row.name }))} range={range} />

        <TeamActivityTimeline
          items={activityFeed.items}
          dict={dict}
          locale={locale}
          timeZone={companyTimezone}
          teamMemberIdByUserId={teamMemberIdByUserId}
        />

        {activityFeed.totalCount > 0 && (
          <Pagination page={activityFeed.page} totalPages={activityFeed.totalPages} dict={dict} searchParams={params} basePath="/dashboard/team/performance" />
        )}
      </PerformanceSection>
    </div>
  );
}
