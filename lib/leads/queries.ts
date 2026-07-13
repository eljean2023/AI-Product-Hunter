import { prisma } from "../prisma";
import { LeadStatus, SalesStatus, type Lead, type ActivityLog, type SubscriptionPlanCode } from "../../generated/prisma/client";
import { HOT_LEAD_SCORE_THRESHOLD } from "./scoring";
import { getLeadLimitForPlan, TRIAL_LEAD_LIMIT } from "../subscriptions/limits";

export { HOT_LEAD_SCORE_THRESHOLD };
const RECENT_DAYS_WINDOW = 14;
const SCORE_BUCKETS = [
  { label: "0-39", min: 0, max: 39 },
  { label: "40-69", min: 40, max: 69 },
  { label: "70-84", min: 70, max: 84 },
  { label: "85-100", min: 85, max: 100 },
] as const;

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function dateKey(date: Date): string {
  return startOfDay(date).toISOString().slice(0, 10);
}

export interface DashboardStats {
  totalLeads: number;
  hotLeads: number;
  averageLeadScore: number;
  newLeadsToday: number;
}

export async function getDashboardStats(companyId: string): Promise<DashboardStats> {
  const today = startOfDay(new Date());

  const [totalLeads, hotLeads, newLeadsToday, scoreAggregate] = await Promise.all([
    prisma.lead.count({ where: { companyId } }),
    prisma.lead.count({ where: { companyId, leadScore: { gte: HOT_LEAD_SCORE_THRESHOLD } } }),
    prisma.lead.count({ where: { companyId, createdAt: { gte: today } } }),
    prisma.lead.aggregate({ where: { companyId }, _avg: { leadScore: true } }),
  ]);

  return {
    totalLeads,
    hotLeads,
    newLeadsToday,
    averageLeadScore: Math.round(scoreAggregate._avg.leadScore ?? 0),
  };
}

export interface LeadsByDayPoint {
  date: string;
  count: number;
}

export async function getLeadsByDayChartData(companyId: string): Promise<LeadsByDayPoint[]> {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (RECENT_DAYS_WINDOW - 1));

  const leads = await prisma.lead.findMany({
    where: { companyId, createdAt: { gte: since } },
    select: { createdAt: true },
  });

  const counts = new Map<string, number>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setDate(day.getDate() + i);
    counts.set(dateKey(day), 0);
  }

  for (const lead of leads) {
    const key = dateKey(lead.createdAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([date, count]) => ({ date, count }));
}

export interface LeadsByScorePoint {
  range: string;
  count: number;
}

export async function getLeadsByScoreChartData(companyId: string): Promise<LeadsByScorePoint[]> {
  const leads = await prisma.lead.findMany({ where: { companyId }, select: { leadScore: true } });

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

export async function getConversionTrend(companyId: string): Promise<ConversionTrendPoint[]> {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (RECENT_DAYS_WINDOW - 1));

  const leads = await prisma.lead.findMany({
    where: { companyId, createdAt: { gte: since } },
    select: { createdAt: true, status: true },
  });

  const totals = new Map<string, { total: number; converted: number }>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setDate(day.getDate() + i);
    totals.set(dateKey(day), { total: 0, converted: 0 });
  }

  for (const lead of leads) {
    const key = dateKey(lead.createdAt);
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

export async function getLeadsByIndustryChartData(companyId: string): Promise<LeadsByIndustryPoint[]> {
  const grouped = await prisma.lead.groupBy({
    by: ["nicho"],
    where: { companyId },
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
  sortField?: LeadSortField;
  sortDirection?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface LeadsPageResult {
  leads: Lead[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const DEFAULT_PAGE_SIZE = 10;

export async function getLeadsPage(companyId: string, filters: LeadsPageFilters): Promise<LeadsPageResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const sortField = filters.sortField ?? "createdAt";
  const sortDirection = filters.sortDirection ?? "desc";

  const where = {
    companyId,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.salesStatus ? { salesStatus: filters.salesStatus } : {}),
    ...(filters.industry ? { nicho: filters.industry } : {}),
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

  const [leads, totalCount] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { [sortField]: sortDirection },
      skip: (page - 1) * pageSize,
      take: pageSize,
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

// Powers the Dashboard's "Today's Follow-ups" reminder — a plain scan of leads due today, not a
// calendar/task system. Won/Lost leads are excluded since a closed deal needs no reminding.
export async function getTodaysFollowUps(companyId: string): Promise<TodaysFollowUpItem[]> {
  const start = startOfDay(new Date());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const leads = await prisma.lead.findMany({
    where: {
      companyId,
      followUpAt: { gte: start, lt: end },
      salesStatus: { notIn: [SalesStatus.WON, SalesStatus.LOST] },
    },
    orderBy: { followUpAt: "asc" },
    select: { id: true, name: true, nextAction: true, followUpAt: true },
  });

  return leads.map((lead) => ({ id: lead.id, name: lead.name, nextAction: lead.nextAction, followUpAt: lead.followUpAt as Date }));
}

export async function getLeadById(companyId: string, id: string) {
  return prisma.lead.findFirst({
    where: { id, companyId },
    include: {
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      scoreHistory: { orderBy: { createdAt: "desc" } },
      activityLogs: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
    },
  });
}
