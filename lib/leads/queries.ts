import { prisma } from "../prisma";
import {
  ActivityType,
  LeadStatus,
  SalesStatus,
  type Lead,
  type ActivityLog,
  type SubscriptionPlanCode,
} from "../../generated/prisma/client";
import { HOT_LEAD_SCORE_THRESHOLD } from "./scoring";
import { TEAM_ACTIVITY_TYPES } from "./constants";
import { getLeadLimitForPlan, TRIAL_LEAD_LIMIT } from "../subscriptions/limits";
import { startOfDayInTimeZone } from "../datetime/timezone";

export { HOT_LEAD_SCORE_THRESHOLD };
const RECENT_DAYS_WINDOW = 14;
const SCORE_BUCKETS = [
  { label: "0-39", min: 0, max: 39 },
  { label: "40-69", min: 40, max: 69 },
  { label: "70-84", min: 70, max: 84 },
  { label: "85-100", min: 85, max: 100 },
] as const;

// "Today"/"which calendar day" always means the COMPANY's local day, not the server process's —
// every day-bucketing query in this file goes through this one function.
function dateKey(date: Date, timeZone: string): string {
  return startOfDayInTimeZone(date, timeZone).toISOString().slice(0, 10);
}

export interface DashboardStats {
  totalLeads: number;
  hotLeads: number;
  averageLeadScore: number;
  newLeadsToday: number;
  // Company-wide only — omitted (both 0) when scoped to a single member's own leads, since
  // "assigned vs unassigned" is meaningless from a single assignee's point of view.
  assignedLeads: number;
  unassignedLeads: number;
}

// `viewerUserId`, when passed, scopes every count to that user's own assigned leads — same
// hard-boundary pattern as getLeadsPage/getRecentActivity's viewerUserId. Admins call this
// without it and see the whole company's numbers, unchanged.
export async function getDashboardStats(companyId: string, timeZone: string, viewerUserId?: string): Promise<DashboardStats> {
  const today = startOfDayInTimeZone(new Date(), timeZone);
  const scopeWhere = viewerUserId ? { assignedToId: viewerUserId } : {};

  const [totalLeads, hotLeads, newLeadsToday, scoreAggregate, assignedLeads, unassignedLeads] = await Promise.all([
    prisma.lead.count({ where: { companyId, ...scopeWhere } }),
    prisma.lead.count({ where: { companyId, ...scopeWhere, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } } }),
    prisma.lead.count({ where: { companyId, ...scopeWhere, createdAt: { gte: today } } }),
    prisma.lead.aggregate({ where: { companyId, ...scopeWhere }, _avg: { leadScore: true } }),
    viewerUserId ? Promise.resolve(0) : prisma.lead.count({ where: { companyId, assignedToId: { not: null } } }),
    viewerUserId ? Promise.resolve(0) : prisma.lead.count({ where: { companyId, assignedToId: null } }),
  ]);

  return {
    totalLeads,
    hotLeads,
    newLeadsToday,
    averageLeadScore: Math.round(scoreAggregate._avg.leadScore ?? 0),
    assignedLeads,
    unassignedLeads,
  };
}

export interface LeadsPerMemberPoint {
  userId: string;
  name: string;
  count: number;
}

// Powers the Admin dashboard's "Leads per Member" card — admin-only (see app/dashboard/page.tsx),
// so this is never viewer-scoped the way the other dashboard queries are.
export async function getLeadsPerMember(companyId: string): Promise<LeadsPerMemberPoint[]> {
  const grouped = await prisma.lead.groupBy({
    by: ["assignedToId"],
    where: { companyId, assignedToId: { not: null } },
    _count: true,
  });
  if (grouped.length === 0) return [];

  const memberIds = grouped.map((entry) => entry.assignedToId).filter((id): id is string => id !== null);
  const members = await prisma.user.findMany({ where: { id: { in: memberIds } }, select: { id: true, name: true } });
  const nameById = new Map(members.map((member) => [member.id, member.name]));

  return grouped
    .filter((entry): entry is typeof entry & { assignedToId: string } => entry.assignedToId !== null)
    .map((entry) => ({ userId: entry.assignedToId, name: nameById.get(entry.assignedToId) ?? "—", count: entry._count }))
    .sort((a, b) => b.count - a.count);
}

export interface LeadsByDayPoint {
  date: string;
  count: number;
}

export async function getLeadsByDayChartData(companyId: string, timeZone: string, viewerUserId?: string): Promise<LeadsByDayPoint[]> {
  const since = startOfDayInTimeZone(new Date(), timeZone);
  since.setUTCDate(since.getUTCDate() - (RECENT_DAYS_WINDOW - 1));

  const leads = await prisma.lead.findMany({
    where: { companyId, ...(viewerUserId ? { assignedToId: viewerUserId } : {}), createdAt: { gte: since } },
    select: { createdAt: true },
  });

  const counts = new Map<string, number>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setUTCDate(day.getUTCDate() + i);
    counts.set(dateKey(day, timeZone), 0);
  }

  for (const lead of leads) {
    const key = dateKey(lead.createdAt, timeZone);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([date, count]) => ({ date, count }));
}

export interface LeadsByScorePoint {
  range: string;
  count: number;
}

export async function getLeadsByScoreChartData(companyId: string, viewerUserId?: string): Promise<LeadsByScorePoint[]> {
  const leads = await prisma.lead.findMany({
    where: { companyId, ...(viewerUserId ? { assignedToId: viewerUserId } : {}) },
    select: { leadScore: true },
  });

  return SCORE_BUCKETS.map((bucket) => ({
    range: bucket.label,
    count: leads.filter((lead) => lead.leadScore >= bucket.min && lead.leadScore <= bucket.max).length,
  }));
}

export interface ConversionTrendPoint {
  date: string;
  totalLeads: number;
  conversionRate: number;
}

export async function getConversionTrend(companyId: string, timeZone: string, viewerUserId?: string): Promise<ConversionTrendPoint[]> {
  const since = startOfDayInTimeZone(new Date(), timeZone);
  since.setUTCDate(since.getUTCDate() - (RECENT_DAYS_WINDOW - 1));

  const leads = await prisma.lead.findMany({
    where: { companyId, ...(viewerUserId ? { assignedToId: viewerUserId } : {}), createdAt: { gte: since } },
    select: { createdAt: true, status: true },
  });

  const totals = new Map<string, { total: number; converted: number }>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setUTCDate(day.getUTCDate() + i);
    totals.set(dateKey(day, timeZone), { total: 0, converted: 0 });
  }

  for (const lead of leads) {
    const key = dateKey(lead.createdAt, timeZone);
    const bucket = totals.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    if (lead.status === LeadStatus.CITA_AGENDADA) bucket.converted += 1;
  }

  return Array.from(totals.entries()).map(([date, { total, converted }]) => ({
    date,
    totalLeads: total,
    conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
  }));
}

export interface LeadsByIndustryPoint {
  industry: string;
  count: number;
}

export async function getLeadsByIndustryChartData(companyId: string, viewerUserId?: string): Promise<LeadsByIndustryPoint[]> {
  const grouped = await prisma.lead.groupBy({
    by: ["nicho"],
    where: { companyId, ...(viewerUserId ? { assignedToId: viewerUserId } : {}) },
    _count: { _all: true },
  });

  return grouped
    .map((group) => ({ industry: group.nicho, count: group._count._all }))
    .sort((a, b) => b.count - a.count);
}

export interface RecentActivityItem {
  id: string;
  type: ActivityLog["type"];
  message: string;
  createdAt: Date;
  leadName: string | null;
  userName: string | null;
}

// `viewerUserId`, when passed, restricts the feed to that user's own actions plus
// system-generated entries (userId null, e.g. public lead intake) — used for a Member/USER
// role on the dashboard overview, who shouldn't see other teammates' activity. Admins call
// this without it and see the whole company's feed, unchanged (see the Team page for the
// admin-only cross-team view).
export async function getRecentActivity(
  companyId: string,
  take = 10,
  viewerUserId?: string,
): Promise<RecentActivityItem[]> {
  const activity = await prisma.activityLog.findMany({
    where: viewerUserId ? { companyId, OR: [{ userId: viewerUserId }, { userId: null }] } : { companyId },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      lead: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  return activity.map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: entry.createdAt,
    leadName: entry.lead?.name ?? null,
    userName: entry.user?.name ?? null,
  }));
}

export interface TeamMemberActivity {
  userId: string;
  lastActiveAt: Date;
}

// Powers the "Last active" column on the Team page (admin-only) — one grouped query instead
// of scanning every ActivityLog row per member.
export async function getTeamMemberLastActivity(companyId: string): Promise<TeamMemberActivity[]> {
  const grouped = await prisma.activityLog.groupBy({
    by: ["userId"],
    where: { companyId, userId: { not: null } },
    _max: { createdAt: true },
  });

  return grouped
    .filter((entry): entry is typeof entry & { userId: string } => entry.userId !== null && entry._max.createdAt !== null)
    .map((entry) => ({ userId: entry.userId, lastActiveAt: entry._max.createdAt as Date }));
}

// Powers the Team Member Details page's "Recent activity" list — a single member's own
// actions only (unlike getRecentActivity's company-wide/viewer-scoped feed), same
// RecentActivityItem shape so RecentActivityTable renders it without changes.
export async function getMemberActivity(companyId: string, userId: string, take = 20): Promise<RecentActivityItem[]> {
  const activity = await prisma.activityLog.findMany({
    where: { companyId, userId },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      lead: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  return activity.map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: entry.createdAt,
    leadName: entry.lead?.name ?? null,
    userName: entry.user?.name ?? null,
  }));
}

export interface GlobalRecentActivityItem extends RecentActivityItem {
  companyName: string | null;
}

export async function getGlobalRecentActivity(take = 20): Promise<GlobalRecentActivityItem[]> {
  const activity = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take,
    include: {
      lead: { select: { name: true } },
      user: { select: { name: true } },
      company: { select: { name: true } },
    },
  });

  return activity.map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: entry.createdAt,
    leadName: entry.lead?.name ?? null,
    userName: entry.user?.name ?? null,
    companyName: entry.company?.name ?? null,
  }));
}

export type LeadSortField = "createdAt" | "leadScore" | "name";
export type SortDirection = "asc" | "desc";

export interface LeadsPageFilters {
  search?: string;
  status?: LeadStatus;
  salesStatus?: SalesStatus;
  industry?: string;
  // Admin-only choice from the "Assigned To" filter dropdown — ignored entirely (see
  // viewerUserId below) for a non-admin caller, whose visibility is enforced server-side
  // regardless of what this value claims. "unassigned" -> assignedToId: null; anything else is
  // treated as a specific userId.
  assignee?: "unassigned" | (string & {});
  // Admin-only "Hot Leads" priority shortcut (see the indicator in app/dashboard/leads/page.tsx) —
  // composes with every other filter above rather than replacing them, so search/status/industry
  // still narrow the results further while this is active.
  priority?: "hot";
  sortField?: LeadSortField;
  sortDirection?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface LeadsPageResult {
  leads: (Lead & { assignedTo: { id: string; name: string } | null })[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const DEFAULT_PAGE_SIZE = 10;

// `viewerUserId`, when passed, hard-scopes results to that user's own assigned leads — this is
// the actual security boundary (see app/dashboard/leads/page.tsx), not just a UI filter choice;
// it always wins over `filters.assignee` since a plain Member's view must never be overridable
// by a manipulated query-string param. Admins call this without it and can additionally narrow
// via `filters.assignee` (mirrors getRecentActivity's viewerUserId pattern).
export async function getLeadsPage(
  companyId: string,
  filters: LeadsPageFilters,
  viewerUserId?: string,
): Promise<LeadsPageResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const sortField = filters.sortField;
  const sortDirection = filters.sortDirection ?? "desc";

  const assigneeFilter = viewerUserId
    ? { assignedToId: viewerUserId }
    : filters.assignee === "unassigned"
      ? { assignedToId: null }
      : filters.assignee
        ? { assignedToId: filters.assignee }
        : {};

  const where = {
    companyId,
    ...assigneeFilter,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.salesStatus ? { salesStatus: filters.salesStatus } : {}),
    ...(filters.industry ? { nicho: filters.industry } : {}),
    ...(filters.priority === "hot" ? { leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" as const } },
            { email: { contains: filters.search, mode: "insensitive" as const } },
            { companyName: { contains: filters.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  // No explicit sort chosen (a fresh page load, not a column-header click) -> default to the
  // sales-workflow ordering: hottest leadScore first, newest createdAt as the tiebreaker within
  // a given score. Sorting purely by leadScore desc already keeps Hot (80-100) above Warm (50-79)
  // above Cold (<50) as a side effect of numeric ordering, so no separate bucket/CASE is needed.
  const orderBy = sortField ? { [sortField]: sortDirection } : [{ leadScore: "desc" as const }, { createdAt: "desc" as const }];

  const [leads, totalCount] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { assignedTo: { select: { id: true, name: true } } },
    }),
    prisma.lead.count({ where }),
  ]);

  return {
    leads,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

// Powers the Admin-only "Hot Leads" indicator on the Leads page, which links to
// /dashboard/leads?priority=hot - a view now hard-scoped to unassigned leads only (see
// getLeadsPage's admin call in app/dashboard/leads/page.tsx), so this count must match that same
// unassigned scope or the badge number and the filtered results it links to would disagree. Once
// a hot lead is assigned to a Team Member, it's off the Admin's plate and correctly drops out of
// this count, same as it drops out of the page itself.
export async function getHotLeadsCount(companyId: string): Promise<number> {
  return prisma.lead.count({ where: { companyId, assignedToId: null, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } } });
}

export async function getLeadIndustries(companyId: string): Promise<string[]> {
  const leads = await prisma.lead.findMany({
    where: { companyId },
    select: { nicho: true },
    distinct: ["nicho"],
  });
  return leads.map((lead) => lead.nicho).sort();
}

export interface LeadUsage {
  count: number;
  limit: number | null;
  isAtLimit: boolean;
}

export async function getLeadUsage(
  companyId: string,
  planCode: SubscriptionPlanCode | string,
  trialActive = false,
): Promise<LeadUsage> {
  const limit = trialActive ? TRIAL_LEAD_LIMIT : getLeadLimitForPlan(planCode);
  const count = await prisma.lead.count({ where: { companyId } });
  return { count, limit, isAtLimit: limit !== null && count >= limit };
}

export interface TodaysFollowUpItem {
  id: string;
  name: string;
  nextAction: string | null;
  followUpAt: Date;
}

// Powers the Dashboard's "Today's Follow-ups" reminder — a plain scan of leads due today (in
// the COMPANY's local day, not the server process's), not a calendar/task system. Won/Lost
// leads are excluded since a closed deal needs no reminding. `viewerUserId`, when passed, scopes
// to that member's own assigned leads only — admins call this without it and see every
// company-wide follow-up, unchanged.
export async function getTodaysFollowUps(companyId: string, timeZone: string, viewerUserId?: string): Promise<TodaysFollowUpItem[]> {
  const start = startOfDayInTimeZone(new Date(), timeZone);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  const leads = await prisma.lead.findMany({
    where: {
      companyId,
      ...(viewerUserId ? { assignedToId: viewerUserId } : {}),
      followUpAt: { gte: start, lt: end },
      salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
    },
    orderBy: { followUpAt: "asc" },
    select: { id: true, name: true, nextAction: true, followUpAt: true },
  });

  return leads.map((lead) => ({ id: lead.id, name: lead.name, nextAction: lead.nextAction, followUpAt: lead.followUpAt as Date }));
}

export interface MemberDashboardSummary {
  assignedLeads: number;
  hotLeads: number;
  followUpsToday: number;
  overdue: number;
}

// Powers the Member dashboard's "Today's Summary" row — always scoped to one member's own
// assigned leads (unlike getDashboardStats, this has no admin/company-wide mode). Mirrors the
// counting logic already used by getTodaysFollowUps (today's window) and
// getLeadsNeedingAttention (overdue = followUpAt in the past), just pre-scoped to a single user.
export async function getMemberDashboardSummary(
  companyId: string,
  viewerUserId: string,
  timeZone: string,
): Promise<MemberDashboardSummary> {
  const todayStart = startOfDayInTimeZone(new Date(), timeZone);
  const todayEnd = new Date(todayStart);
  todayEnd.setUTCDate(todayEnd.getUTCDate() + 1);

  const [assignedLeads, hotLeads, followUpsToday, overdue] = await Promise.all([
    prisma.lead.count({ where: { companyId, assignedToId: viewerUserId } }),
    prisma.lead.count({ where: { companyId, assignedToId: viewerUserId, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } } }),
    prisma.lead.count({
      where: {
        companyId,
        assignedToId: viewerUserId,
        followUpAt: { gte: todayStart, lt: todayEnd },
        salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
      },
    }),
    prisma.lead.count({
      where: {
        companyId,
        assignedToId: viewerUserId,
        followUpAt: { lt: new Date() },
        salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
      },
    }),
  ]);

  return { assignedLeads, hotLeads, followUpsToday, overdue };
}

export interface MemberTaskItem {
  id: string;
  name: string;
  companyName: string | null;
  nextAction: string | null;
  followUpAt: Date;
}

const MEMBER_TASKS_LIMIT = 8;

// Powers the Member dashboard's "My Tasks" list — every one of this member's own leads with a
// scheduled follow-up, overdue OR upcoming (unlike getTodaysFollowUps, not restricted to today).
// Members-only; always scoped to a single viewerUserId.
export async function getMemberTasks(
  companyId: string,
  viewerUserId: string,
  limit = MEMBER_TASKS_LIMIT,
): Promise<MemberTaskItem[]> {
  const leads = await prisma.lead.findMany({
    where: {
      companyId,
      assignedToId: viewerUserId,
      followUpAt: { not: null },
      salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
    },
    orderBy: { followUpAt: "asc" },
    take: limit,
    select: { id: true, name: true, companyName: true, nextAction: true, followUpAt: true },
  });

  return leads.map((lead) => ({ ...lead, followUpAt: lead.followUpAt as Date }));
}

export interface TeamPerformanceOverview {
  assignedLeads: number;
  hotLeads: number;
  negotiating: number;
  won: number;
  lost: number;
  followUpsToday: number;
  followUpsOverdue: number;
}

// Powers the Team Performance page's overview cards — company-wide, admin-only (see
// app/dashboard/team/performance/page.tsx). A handful of independent counts/groupBys
// batched in one Promise.all, not a per-member loop.
export async function getTeamPerformanceOverview(companyId: string, timeZone: string): Promise<TeamPerformanceOverview> {
  const todayStart = startOfDayInTimeZone(new Date(), timeZone);

  const [salesStatusGroups, hotLeads, assignedLeads, todaysFollowUps, followUpsOverdue] = await Promise.all([
    prisma.lead.groupBy({ by: ["salesStatus"], where: { companyId }, _count: true }),
    prisma.lead.count({ where: { companyId, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } } }),
    prisma.lead.count({ where: { companyId, assignedToId: { not: null } } }),
    getTodaysFollowUps(companyId, timeZone),
    prisma.lead.count({
      where: { companyId, followUpAt: { lt: todayStart }, salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] } },
    }),
  ]);

  const countBySalesStatus = Object.fromEntries(salesStatusGroups.map((entry) => [entry.salesStatus, entry._count])) as Partial<
    Record<SalesStatus, number>
  >;

  return {
    assignedLeads,
    hotLeads,
    negotiating: countBySalesStatus[SalesStatus.NEGOTIATING] ?? 0,
    won: countBySalesStatus[SalesStatus.WON] ?? 0,
    lost: countBySalesStatus[SalesStatus.LOST] ?? 0,
    followUpsToday: todaysFollowUps.length,
    followUpsOverdue,
  };
}

export interface TeamPerformanceMemberRow {
  teamMemberId: string;
  userId: string;
  name: string;
  assignedLeads: number;
  hotLeads: number;
  negotiating: number;
  won: number;
  lost: number;
  followUpsDue: number;
  notesAdded: number;
  statusChanges: number;
  lastActivityAt: Date | null;
  lastLoginAt: Date | null;
  conversionRate: number;
}

const STATUS_CHANGE_ACTIVITY_TYPES = [ActivityType.SALES_STATUS_CHANGED, ActivityType.LEAD_WON, ActivityType.LEAD_LOST];

// Powers the Team Performance table — one row per active member, batched across the whole
// team in a fixed number of grouped queries (not one query per member) to avoid N+1 as the
// team grows. Mirrors app/dashboard/team/[id]/page.tsx's per-member query shape.
export async function getTeamPerformanceByMember(companyId: string): Promise<TeamPerformanceMemberRow[]> {
  const teamMembers = await prisma.teamMember.findMany({
    where: { companyId, status: "ACTIVE", userId: { not: null } },
    include: { user: { select: { id: true, name: true } } },
  });
  const activeMembers = teamMembers.filter(
    (member): member is typeof member & { userId: string; user: { id: string; name: string } } =>
      member.userId !== null && member.user !== null,
  );
  if (activeMembers.length === 0) return [];

  const userIds = activeMembers.map((member) => member.userId);
  const now = new Date();

  const [salesStatusGroups, hotGroups, followUpGroups, activityGroups, lastActivity, lastLoginGroups] = await Promise.all([
    prisma.lead.groupBy({ by: ["assignedToId", "salesStatus"], where: { companyId, assignedToId: { in: userIds } }, _count: true }),
    prisma.lead.groupBy({
      by: ["assignedToId"],
      where: { companyId, assignedToId: { in: userIds }, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } },
      _count: true,
    }),
    prisma.lead.groupBy({
      by: ["assignedToId"],
      where: {
        companyId,
        assignedToId: { in: userIds },
        followUpAt: { lte: now },
        salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
      },
      _count: true,
    }),
    prisma.activityLog.groupBy({
      by: ["userId", "type"],
      where: { companyId, userId: { in: userIds }, type: { in: [ActivityType.NOTE_ADDED, ...STATUS_CHANGE_ACTIVITY_TYPES] } },
      _count: true,
    }),
    getTeamMemberLastActivity(companyId),
    prisma.activityLog.groupBy({
      by: ["userId"],
      where: { companyId, userId: { in: userIds }, type: ActivityType.USER_LOGIN },
      _max: { createdAt: true },
    }),
  ]);

  const lastActivityByUserId = new Map(lastActivity.map((entry) => [entry.userId, entry.lastActiveAt]));
  const lastLoginByUserId = new Map(
    lastLoginGroups
      .filter((entry): entry is typeof entry & { userId: string } => entry.userId !== null && entry._max.createdAt !== null)
      .map((entry) => [entry.userId, entry._max.createdAt as Date]),
  );

  return activeMembers.map((member) => {
    const userId = member.userId;
    const statusCounts = salesStatusGroups.filter((entry) => entry.assignedToId === userId);
    const negotiating = statusCounts.find((entry) => entry.salesStatus === SalesStatus.NEGOTIATING)?._count ?? 0;
    const won = statusCounts.find((entry) => entry.salesStatus === SalesStatus.WON)?._count ?? 0;
    const lost = statusCounts.find((entry) => entry.salesStatus === SalesStatus.LOST)?._count ?? 0;
    const assignedLeads = statusCounts.reduce((sum, entry) => sum + entry._count, 0);
    const hotLeads = hotGroups.find((entry) => entry.assignedToId === userId)?._count ?? 0;
    const followUpsDue = followUpGroups.find((entry) => entry.assignedToId === userId)?._count ?? 0;
    const memberActivity = activityGroups.filter((entry) => entry.userId === userId);
    const notesAdded = memberActivity.find((entry) => entry.type === ActivityType.NOTE_ADDED)?._count ?? 0;
    const statusChanges = memberActivity
      .filter((entry) => (STATUS_CHANGE_ACTIVITY_TYPES as ActivityType[]).includes(entry.type))
      .reduce((sum, entry) => sum + entry._count, 0);

    return {
      teamMemberId: member.id,
      userId,
      name: member.user.name,
      assignedLeads,
      hotLeads,
      negotiating,
      won,
      lost,
      followUpsDue,
      notesAdded,
      statusChanges,
      lastActivityAt: lastActivityByUserId.get(userId) ?? null,
      lastLoginAt: lastLoginByUserId.get(userId) ?? null,
      conversionRate: assignedLeads > 0 ? Math.round((won / assignedLeads) * 100) : 0,
    };
  });
}

export interface TeamWeeklyActivityRow {
  userId: string;
  weeklyActivityCount: number;
}

// Powers the Team Performance page's "Most productive this week" leaderboard callout — same
// batched-groupBy shape as getTeamPerformanceByMember's all-time activityGroups above, just
// windowed to createdAt >= weekStart so the ranking reflects this week's work, not all-time
// totals.
export async function getTeamWeeklyActivityCounts(
  companyId: string,
  userIds: string[],
  weekStart: Date,
): Promise<TeamWeeklyActivityRow[]> {
  if (userIds.length === 0) return [];

  const activityGroups = await prisma.activityLog.groupBy({
    by: ["userId"],
    where: {
      companyId,
      userId: { in: userIds },
      type: { in: [ActivityType.NOTE_ADDED, ...STATUS_CHANGE_ACTIVITY_TYPES] },
      createdAt: { gte: weekStart },
    },
    _count: true,
  });

  return activityGroups
    .filter((entry): entry is typeof entry & { userId: string } => entry.userId !== null)
    .map((entry) => ({ userId: entry.userId, weeklyActivityCount: entry._count }));
}

export interface AttentionLeadItem {
  id: string;
  name: string;
  followUpAt: Date | null;
  assignedToName: string | null;
}

export interface LeadsNeedingAttention {
  overdueFollowUps: AttentionLeadItem[];
  unassignedHotLeads: AttentionLeadItem[];
}

const NEEDS_ATTENTION_LIMIT = 10;

// Powers the Team Performance page's "Needs Attention" section — the concrete lead-level list
// behind the company-wide followUpsOverdue count already shown by getTeamPerformanceOverview,
// plus hot leads nobody has picked up yet. Same findMany/select shape as getTodaysFollowUps.
export async function getLeadsNeedingAttention(companyId: string): Promise<LeadsNeedingAttention> {
  const [overdue, unassignedHot] = await Promise.all([
    prisma.lead.findMany({
      where: {
        companyId,
        followUpAt: { lt: new Date() },
        salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
      },
      orderBy: { followUpAt: "asc" },
      take: NEEDS_ATTENTION_LIMIT,
      select: { id: true, name: true, followUpAt: true, assignedTo: { select: { name: true } } },
    }),
    prisma.lead.findMany({
      where: { companyId, assignedToId: null, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } },
      orderBy: { leadScore: "desc" },
      take: NEEDS_ATTENTION_LIMIT,
      select: { id: true, name: true, followUpAt: true, assignedTo: { select: { name: true } } },
    }),
  ]);

  const toItem = (lead: { id: string; name: string; followUpAt: Date | null; assignedTo: { name: string } | null }): AttentionLeadItem => ({
    id: lead.id,
    name: lead.name,
    followUpAt: lead.followUpAt,
    assignedToName: lead.assignedTo?.name ?? null,
  });

  return {
    overdueFollowUps: overdue.map(toItem),
    unassignedHotLeads: unassignedHot.map(toItem),
  };
}

export interface TeamActivityFeedFilters {
  from?: Date;
  to?: Date;
  memberId?: string;
  activityType?: ActivityType;
}

export interface TeamActivityFeedItem {
  id: string;
  type: ActivityType;
  message: string;
  createdAt: Date;
  leadId: string | null;
  leadName: string | null;
  userId: string | null;
  userName: string | null;
}

export interface TeamActivityFeedResult {
  items: TeamActivityFeedItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const TEAM_ACTIVITY_PAGE_SIZE = 20;

// Powers the Team Performance timeline — DB-paginated (skip/take, same shape as
// getLeadsPage) so a long activity history is never loaded in full. Defaults to
// TEAM_ACTIVITY_TYPES when no specific activityType filter is chosen.
export async function getTeamActivityFeed(
  companyId: string,
  filters: TeamActivityFeedFilters,
  page = 1,
  pageSize = TEAM_ACTIVITY_PAGE_SIZE,
): Promise<TeamActivityFeedResult> {
  const where = {
    companyId,
    type: { in: filters.activityType ? [filters.activityType] : [...TEAM_ACTIVITY_TYPES] },
    ...(filters.memberId ? { userId: filters.memberId } : {}),
    ...(filters.from || filters.to
      ? {
          createdAt: {
            ...(filters.from ? { gte: filters.from } : {}),
            ...(filters.to ? { lt: filters.to } : {}),
          },
        }
      : {}),
  };

  const [activity, totalCount] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        lead: { select: { id: true, name: true } },
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.activityLog.count({ where }),
  ]);

  return {
    items: activity.map((entry) => ({
      id: entry.id,
      type: entry.type,
      message: entry.message,
      createdAt: entry.createdAt,
      leadId: entry.lead?.id ?? null,
      leadName: entry.lead?.name ?? null,
      userId: entry.user?.id ?? null,
      userName: entry.user?.name ?? null,
    })),
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

// `viewerUserId`, when passed, scopes to that member's own assigned lead only — a Member
// requesting a colleague's lead by id gets null (-> notFound()) instead of a full view, same
// hard security boundary as getLeadsPage/getTodaysFollowUps. Admin-tier callers omit it.
export async function getLeadById(companyId: string, id: string, viewerUserId?: string) {
  return prisma.lead.findFirst({
    where: { id, companyId, ...(viewerUserId ? { assignedToId: viewerUserId } : {}) },
    include: {
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      scoreHistory: { orderBy: { createdAt: "desc" } },
      activityLogs: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
      company: { select: { timezone: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });
}

// Cross-company scan powering the follow-up reminder cron (app/api/cron/followup-reminders) —
// every assigned lead whose follow-up time has passed and hasn't been reminded about yet.
// `followUpReminderSentAt: null` is the exactly-once-per-scheduled-event guard: the cron sets
// it right after sending, and updateSalesWorkflowAction resets it to null whenever followUpAt
// itself changes, so rescheduling re-arms exactly one future reminder. Unassigned leads are
// never included — admins already see those company-wide via the dashboard's "Today's
// Follow-ups" widget, no email needed.
export async function getDueFollowUpReminders() {
  return prisma.lead.findMany({
    where: {
      assignedToId: { not: null },
      followUpAt: { lte: new Date() },
      followUpReminderSentAt: null,
      salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
    },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
      company: { select: { id: true, name: true, timezone: true } },
    },
  });
}
