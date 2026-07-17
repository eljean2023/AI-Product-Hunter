import { prisma } from "../prisma";
import {
  ActivityType,
  EvaluationStatus,
  type Product,
  type ActivityLog,
  type SubscriptionPlanCode,
} from "../../generated/prisma/client";
import { STRONG_OPPORTUNITY_THRESHOLD } from "./scoring";
import { TEAM_ACTIVITY_TYPES } from "./constants";
import { getProductLimitForPlan, TRIAL_PRODUCT_LIMIT } from "../subscriptions/limits";
import { startOfDayInTimeZone } from "../datetime/timezone";

export { STRONG_OPPORTUNITY_THRESHOLD };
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
  totalProducts: number;
  highOpportunityProducts: number;
  averageOpportunityScore: number;
  newProductsToday: number;
}

// `viewerUserId`, when passed, scopes every count to that user's own analyzed products — same
// hard-boundary pattern as getProductsPage/getRecentActivity's viewerUserId. Admins call this
// without it and see the whole company's numbers, unchanged.
export async function getDashboardStats(companyId: string, timeZone: string, viewerUserId?: string): Promise<DashboardStats> {
  const today = startOfDayInTimeZone(new Date(), timeZone);
  const scopeWhere = viewerUserId ? { createdById: viewerUserId } : {};

  const [totalProducts, highOpportunityProducts, newProductsToday, scoreAggregate] = await Promise.all([
    prisma.product.count({ where: { companyId, ...scopeWhere } }),
    prisma.product.count({ where: { companyId, ...scopeWhere, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } } }),
    prisma.product.count({ where: { companyId, ...scopeWhere, createdAt: { gte: today } } }),
    prisma.product.aggregate({ where: { companyId, ...scopeWhere }, _avg: { opportunityScore: true } }),
  ]);

  return {
    totalProducts,
    highOpportunityProducts,
    newProductsToday,
    averageOpportunityScore: Math.round(scoreAggregate._avg.opportunityScore ?? 0),
  };
}

export interface ProductsPerMemberPoint {
  userId: string;
  name: string;
  count: number;
}

// Powers the Admin dashboard's "Products per Member" card — admin-only (see app/dashboard/page.tsx),
// so this is never viewer-scoped the way the other dashboard queries are.
export async function getProductsPerMember(companyId: string): Promise<ProductsPerMemberPoint[]> {
  const grouped = await prisma.product.groupBy({
    by: ["createdById"],
    where: { companyId, createdById: { not: null } },
    _count: true,
  });
  if (grouped.length === 0) return [];

  const memberIds = grouped.map((entry) => entry.createdById).filter((id): id is string => id !== null);
  const members = await prisma.user.findMany({ where: { id: { in: memberIds } }, select: { id: true, name: true } });
  const nameById = new Map(members.map((member) => [member.id, member.name]));

  return grouped
    .filter((entry): entry is typeof entry & { createdById: string } => entry.createdById !== null)
    .map((entry) => ({ userId: entry.createdById, name: nameById.get(entry.createdById) ?? "—", count: entry._count }))
    .sort((a, b) => b.count - a.count);
}

export interface ProductsByDayPoint {
  date: string;
  count: number;
}

export async function getProductsByDayChartData(companyId: string, timeZone: string, viewerUserId?: string): Promise<ProductsByDayPoint[]> {
  const since = startOfDayInTimeZone(new Date(), timeZone);
  since.setUTCDate(since.getUTCDate() - (RECENT_DAYS_WINDOW - 1));

  const products = await prisma.product.findMany({
    where: { companyId, ...(viewerUserId ? { createdById: viewerUserId } : {}), createdAt: { gte: since } },
    select: { createdAt: true },
  });

  const counts = new Map<string, number>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setUTCDate(day.getUTCDate() + i);
    counts.set(dateKey(day, timeZone), 0);
  }

  for (const product of products) {
    const key = dateKey(product.createdAt, timeZone);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([date, count]) => ({ date, count }));
}

export interface ProductsByScorePoint {
  range: string;
  count: number;
}

export async function getProductsByScoreChartData(companyId: string, viewerUserId?: string): Promise<ProductsByScorePoint[]> {
  const products = await prisma.product.findMany({
    where: { companyId, ...(viewerUserId ? { createdById: viewerUserId } : {}) },
    select: { opportunityScore: true },
  });

  return SCORE_BUCKETS.map((bucket) => ({
    range: bucket.label,
    count: products.filter((product) => product.opportunityScore >= bucket.min && product.opportunityScore <= bucket.max).length,
  }));
}

export interface ValidationTrendPoint {
  date: string;
  totalProducts: number;
  validationRate: number;
}

// Renamed from the old fork's "conversion trend" — % of products created that day which have
// since been marked VALIDATED.
export async function getValidationTrend(companyId: string, timeZone: string, viewerUserId?: string): Promise<ValidationTrendPoint[]> {
  const since = startOfDayInTimeZone(new Date(), timeZone);
  since.setUTCDate(since.getUTCDate() - (RECENT_DAYS_WINDOW - 1));

  const products = await prisma.product.findMany({
    where: { companyId, ...(viewerUserId ? { createdById: viewerUserId } : {}), createdAt: { gte: since } },
    select: { createdAt: true, evaluationStatus: true },
  });

  const totals = new Map<string, { total: number; validated: number }>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setUTCDate(day.getUTCDate() + i);
    totals.set(dateKey(day, timeZone), { total: 0, validated: 0 });
  }

  for (const product of products) {
    const key = dateKey(product.createdAt, timeZone);
    const bucket = totals.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    if (product.evaluationStatus === EvaluationStatus.VALIDATED) bucket.validated += 1;
  }

  return Array.from(totals.entries()).map(([date, { total, validated }]) => ({
    date,
    totalProducts: total,
    validationRate: total > 0 ? Math.round((validated / total) * 100) : 0,
  }));
}

export interface ProductsByCategoryPoint {
  category: string;
  count: number;
}

export async function getProductsByCategoryChartData(companyId: string, viewerUserId?: string): Promise<ProductsByCategoryPoint[]> {
  const grouped = await prisma.product.groupBy({
    by: ["category"],
    where: { companyId, ...(viewerUserId ? { createdById: viewerUserId } : {}) },
    _count: { _all: true },
  });

  return grouped
    .map((group) => ({ category: group.category, count: group._count._all }))
    .sort((a, b) => b.count - a.count);
}

export interface RecentActivityItem {
  id: string;
  type: ActivityLog["type"];
  message: string;
  createdAt: Date;
  productName: string | null;
  userName: string | null;
}

// `viewerUserId`, when passed, restricts the feed to that user's own actions plus
// system-generated entries (userId null) — used for a Member/USER role on the dashboard
// overview, who shouldn't see other teammates' activity. Admins call this without it and see
// the whole company's feed, unchanged.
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
      product: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  return activity.map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: entry.createdAt,
    productName: entry.product?.name ?? null,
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
      product: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  return activity.map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: entry.createdAt,
    productName: entry.product?.name ?? null,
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
      product: { select: { name: true } },
      user: { select: { name: true } },
      company: { select: { name: true } },
    },
  });

  return activity.map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: entry.createdAt,
    productName: entry.product?.name ?? null,
    userName: entry.user?.name ?? null,
    companyName: entry.company?.name ?? null,
  }));
}

export type ProductSortField = "createdAt" | "opportunityScore" | "name";
export type SortDirection = "asc" | "desc";

export interface ProductsPageFilters {
  search?: string;
  evaluationStatus?: EvaluationStatus;
  category?: string;
  // Admin-only choice from the "Created By" filter dropdown — ignored entirely (see
  // viewerUserId below) for a non-admin caller, whose visibility is enforced server-side
  // regardless of what this value claims.
  createdBy?: string;
  // Admin-only "High Opportunity" priority shortcut — composes with every other filter above
  // rather than replacing them.
  priority?: "high";
  sortField?: ProductSortField;
  sortDirection?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface ProductsPageResult {
  products: (Product & { createdBy: { id: string; name: string } | null })[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const DEFAULT_PAGE_SIZE = 10;

// `viewerUserId`, when passed, hard-scopes results to that user's own created products — this
// is the actual security boundary (see app/dashboard/products/page.tsx), not just a UI filter
// choice; it always wins over `filters.createdBy` since a plain Member's view must never be
// overridable by a manipulated query-string param. Admins call this without it and can
// additionally narrow via `filters.createdBy`.
export async function getProductsPage(
  companyId: string,
  filters: ProductsPageFilters,
  viewerUserId?: string,
): Promise<ProductsPageResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const sortField = filters.sortField;
  const sortDirection = filters.sortDirection ?? "desc";

  const creatorFilter = viewerUserId
    ? { createdById: viewerUserId }
    : filters.createdBy
      ? { createdById: filters.createdBy }
      : {};

  const where = {
    companyId,
    ...creatorFilter,
    ...(filters.evaluationStatus ? { evaluationStatus: filters.evaluationStatus } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.priority === "high" ? { opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" as const } },
            { category: { contains: filters.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  // No explicit sort chosen (a fresh page load, not a column-header click) -> default to
  // opportunity-score ordering: highest score first, newest createdAt as the tiebreaker.
  const orderBy = sortField ? { [sortField]: sortDirection } : [{ opportunityScore: "desc" as const }, { createdAt: "desc" as const }];

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { createdBy: { select: { id: true, name: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

// Powers the "High Opportunity" indicator on the Products page.
export async function getHighOpportunityCount(companyId: string): Promise<number> {
  return prisma.product.count({ where: { companyId, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } } });
}

export async function getProductCategories(companyId: string): Promise<string[]> {
  const products = await prisma.product.findMany({
    where: { companyId },
    select: { category: true },
    distinct: ["category"],
  });
  return products.map((product) => product.category).sort();
}

export interface ProductUsage {
  count: number;
  limit: number | null;
  isAtLimit: boolean;
}

export async function getProductUsage(
  companyId: string,
  planCode: SubscriptionPlanCode | string,
  trialActive = false,
): Promise<ProductUsage> {
  const limit = trialActive ? TRIAL_PRODUCT_LIMIT : getProductLimitForPlan(planCode);
  const count = await prisma.product.count({ where: { companyId } });
  return { count, limit, isAtLimit: limit !== null && count >= limit };
}

export interface TodaysReviewItem {
  id: string;
  name: string;
  nextStep: string | null;
  reviewAt: Date;
}

// Powers the Dashboard's "Today's Reviews" reminder — a plain scan of products due for review
// today (in the COMPANY's local day, not the server process's). VALIDATED/REJECTED products
// are excluded since a closed evaluation needs no reminding. `viewerUserId`, when passed,
// scopes to that member's own created products only — admins call this without it and see
// every company-wide review, unchanged.
export async function getTodaysReviews(companyId: string, timeZone: string, viewerUserId?: string): Promise<TodaysReviewItem[]> {
  const start = startOfDayInTimeZone(new Date(), timeZone);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  const products = await prisma.product.findMany({
    where: {
      companyId,
      ...(viewerUserId ? { createdById: viewerUserId } : {}),
      reviewAt: { gte: start, lt: end },
      evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] },
    },
    orderBy: { reviewAt: "asc" },
    select: { id: true, name: true, nextStep: true, reviewAt: true },
  });

  return products.map((product) => ({ id: product.id, name: product.name, nextStep: product.nextStep, reviewAt: product.reviewAt as Date }));
}

export interface MemberDashboardSummary {
  productsAnalyzed: number;
  highOpportunity: number;
  reviewsToday: number;
  overdue: number;
}

// Powers the Member dashboard's "Today's Summary" row — always scoped to one member's own
// created products (unlike getDashboardStats, this has no admin/company-wide mode).
export async function getMemberDashboardSummary(
  companyId: string,
  viewerUserId: string,
  timeZone: string,
): Promise<MemberDashboardSummary> {
  const todayStart = startOfDayInTimeZone(new Date(), timeZone);
  const todayEnd = new Date(todayStart);
  todayEnd.setUTCDate(todayEnd.getUTCDate() + 1);

  const [productsAnalyzed, highOpportunity, reviewsToday, overdue] = await Promise.all([
    prisma.product.count({ where: { companyId, createdById: viewerUserId } }),
    prisma.product.count({ where: { companyId, createdById: viewerUserId, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } } }),
    prisma.product.count({
      where: {
        companyId,
        createdById: viewerUserId,
        reviewAt: { gte: todayStart, lt: todayEnd },
        evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] },
      },
    }),
    prisma.product.count({
      where: {
        companyId,
        createdById: viewerUserId,
        reviewAt: { lt: new Date() },
        evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] },
      },
    }),
  ]);

  return { productsAnalyzed, highOpportunity, reviewsToday, overdue };
}

export interface MemberTaskItem {
  id: string;
  name: string;
  category: string;
  nextStep: string | null;
  reviewAt: Date;
}

const MEMBER_TASKS_LIMIT = 8;

// Powers the Member dashboard's "My Tasks" list — every one of this member's own products with
// a scheduled review, overdue OR upcoming (unlike getTodaysReviews, not restricted to today).
export async function getMemberTasks(
  companyId: string,
  viewerUserId: string,
  limit = MEMBER_TASKS_LIMIT,
): Promise<MemberTaskItem[]> {
  const products = await prisma.product.findMany({
    where: {
      companyId,
      createdById: viewerUserId,
      reviewAt: { not: null },
      evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] },
    },
    orderBy: { reviewAt: "asc" },
    take: limit,
    select: { id: true, name: true, category: true, nextStep: true, reviewAt: true },
  });

  return products.map((product) => ({ ...product, reviewAt: product.reviewAt as Date }));
}

export interface TeamPerformanceOverview {
  productsAnalyzed: number;
  highOpportunity: number;
  researching: number;
  validated: number;
  rejected: number;
  reviewsToday: number;
  reviewsOverdue: number;
}

// Powers the Team Performance page's overview cards — company-wide, admin-only. A handful of
// independent counts/groupBys batched in one Promise.all, not a per-member loop.
export async function getTeamPerformanceOverview(companyId: string, timeZone: string): Promise<TeamPerformanceOverview> {
  const todayStart = startOfDayInTimeZone(new Date(), timeZone);

  const [statusGroups, highOpportunity, productsAnalyzed, todaysReviews, reviewsOverdue] = await Promise.all([
    prisma.product.groupBy({ by: ["evaluationStatus"], where: { companyId }, _count: true }),
    prisma.product.count({ where: { companyId, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } } }),
    prisma.product.count({ where: { companyId, createdById: { not: null } } }),
    getTodaysReviews(companyId, timeZone),
    prisma.product.count({
      where: { companyId, reviewAt: { lt: todayStart }, evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] } },
    }),
  ]);

  const countByStatus = Object.fromEntries(statusGroups.map((entry) => [entry.evaluationStatus, entry._count])) as Partial<
    Record<EvaluationStatus, number>
  >;

  return {
    productsAnalyzed,
    highOpportunity,
    researching: countByStatus[EvaluationStatus.RESEARCHING] ?? 0,
    validated: countByStatus[EvaluationStatus.VALIDATED] ?? 0,
    rejected: countByStatus[EvaluationStatus.REJECTED] ?? 0,
    reviewsToday: todaysReviews.length,
    reviewsOverdue,
  };
}

export interface TeamPerformanceMemberRow {
  teamMemberId: string;
  userId: string;
  name: string;
  productsAnalyzed: number;
  highOpportunity: number;
  validated: number;
  rejected: number;
  reviewsDue: number;
  notesAdded: number;
  statusChanges: number;
  lastActivityAt: Date | null;
  lastLoginAt: Date | null;
  validationRate: number;
}

const STATUS_CHANGE_ACTIVITY_TYPES = [ActivityType.PRODUCT_STATUS_CHANGED, ActivityType.PRODUCT_VALIDATED, ActivityType.PRODUCT_REJECTED];

// Powers the Team Performance table — one row per active member, batched across the whole
// team in a fixed number of grouped queries (not one query per member) to avoid N+1 as the
// team grows.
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

  const [statusGroups, highGroups, reviewGroups, activityGroups, lastActivity, lastLoginGroups] = await Promise.all([
    prisma.product.groupBy({ by: ["createdById", "evaluationStatus"], where: { companyId, createdById: { in: userIds } }, _count: true }),
    prisma.product.groupBy({
      by: ["createdById"],
      where: { companyId, createdById: { in: userIds }, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } },
      _count: true,
    }),
    prisma.product.groupBy({
      by: ["createdById"],
      where: {
        companyId,
        createdById: { in: userIds },
        reviewAt: { lte: now },
        evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] },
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
    const statusCounts = statusGroups.filter((entry) => entry.createdById === userId);
    const validated = statusCounts.find((entry) => entry.evaluationStatus === EvaluationStatus.VALIDATED)?._count ?? 0;
    const rejected = statusCounts.find((entry) => entry.evaluationStatus === EvaluationStatus.REJECTED)?._count ?? 0;
    const productsAnalyzed = statusCounts.reduce((sum, entry) => sum + entry._count, 0);
    const highOpportunity = highGroups.find((entry) => entry.createdById === userId)?._count ?? 0;
    const reviewsDue = reviewGroups.find((entry) => entry.createdById === userId)?._count ?? 0;
    const memberActivity = activityGroups.filter((entry) => entry.userId === userId);
    const notesAdded = memberActivity.find((entry) => entry.type === ActivityType.NOTE_ADDED)?._count ?? 0;
    const statusChanges = memberActivity
      .filter((entry) => (STATUS_CHANGE_ACTIVITY_TYPES as ActivityType[]).includes(entry.type))
      .reduce((sum, entry) => sum + entry._count, 0);

    return {
      teamMemberId: member.id,
      userId,
      name: member.user.name,
      productsAnalyzed,
      highOpportunity,
      validated,
      rejected,
      reviewsDue,
      notesAdded,
      statusChanges,
      lastActivityAt: lastActivityByUserId.get(userId) ?? null,
      lastLoginAt: lastLoginByUserId.get(userId) ?? null,
      validationRate: productsAnalyzed > 0 ? Math.round((validated / productsAnalyzed) * 100) : 0,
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

export interface AttentionProductItem {
  id: string;
  name: string;
  reviewAt: Date | null;
  createdByName: string | null;
}

export interface ProductsNeedingAttention {
  overdueReviews: AttentionProductItem[];
  highOpportunityUnstarted: AttentionProductItem[];
}

const NEEDS_ATTENTION_LIMIT = 10;

// Powers the Team Performance page's "Needs Attention" section — the concrete product-level
// list behind the company-wide reviewsOverdue count already shown by getTeamPerformanceOverview,
// plus high-opportunity products nobody has started evaluating yet (still sitting in NEW).
export async function getProductsNeedingAttention(companyId: string): Promise<ProductsNeedingAttention> {
  const [overdue, highUnstarted] = await Promise.all([
    prisma.product.findMany({
      where: {
        companyId,
        reviewAt: { lt: new Date() },
        evaluationStatus: { notIn: [EvaluationStatus.VALIDATED, EvaluationStatus.REJECTED] },
      },
      orderBy: { reviewAt: "asc" },
      take: NEEDS_ATTENTION_LIMIT,
      select: { id: true, name: true, reviewAt: true, createdBy: { select: { name: true } } },
    }),
    prisma.product.findMany({
      where: { companyId, evaluationStatus: EvaluationStatus.NEW, opportunityScore: { gte: STRONG_OPPORTUNITY_THRESHOLD } },
      orderBy: { opportunityScore: "desc" },
      take: NEEDS_ATTENTION_LIMIT,
      select: { id: true, name: true, reviewAt: true, createdBy: { select: { name: true } } },
    }),
  ]);

  const toItem = (product: { id: string; name: string; reviewAt: Date | null; createdBy: { name: string } | null }): AttentionProductItem => ({
    id: product.id,
    name: product.name,
    reviewAt: product.reviewAt,
    createdByName: product.createdBy?.name ?? null,
  });

  return {
    overdueReviews: overdue.map(toItem),
    highOpportunityUnstarted: highUnstarted.map(toItem),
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
  productId: string | null;
  productName: string | null;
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
// getProductsPage) so a long activity history is never loaded in full. Defaults to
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
        product: { select: { id: true, name: true } },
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
      productId: entry.product?.id ?? null,
      productName: entry.product?.name ?? null,
      userId: entry.user?.id ?? null,
      userName: entry.user?.name ?? null,
    })),
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

// `viewerUserId`, when passed, scopes to that member's own created product only — a Member
// requesting a colleague's product by id gets null (-> notFound()) instead of a full view, same
// hard security boundary as getProductsPage/getTodaysReviews. Admin-tier callers omit it.
export async function getProductById(companyId: string, id: string, viewerUserId?: string) {
  return prisma.product.findFirst({
    where: { id, companyId, ...(viewerUserId ? { createdById: viewerUserId } : {}) },
    include: {
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
      analyses: { orderBy: { createdAt: "desc" } },
      marketSignals: { orderBy: { createdAt: "desc" } },
      activityLogs: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
      company: { select: { timezone: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });
}
