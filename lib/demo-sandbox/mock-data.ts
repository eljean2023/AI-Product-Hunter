import { ActivityType, EvaluationStatus, type Product } from "../../generated/prisma/client";
import type {
  ValidationTrendPoint,
  DashboardStats,
  ProductsByDayPoint,
  ProductsByCategoryPoint,
  ProductsByScorePoint,
  ProductsPageFilters,
  ProductsPageResult,
  RecentActivityItem,
  GlobalRecentActivityItem,
  TodaysReviewItem,
} from "../products/queries";
import type {
  GlobalAlertResponseSpeedMetrics,
  GlobalCategoryOpportunityPoint,
  GlobalProductVolumeForecastPoint,
  PlatformSummary,
} from "../products/global-analytics-queries";
import { STRONG_OPPORTUNITY_THRESHOLD } from "../products/scoring";
import { encodeMarketAnalysis } from "../products/analysis-format";
import type { ApiKeyRow } from "../../app/dashboard/settings/_components/api-keys-settings";
import type { TeamMemberRow } from "../../app/dashboard/settings/_components/team-members-settings";
import type { TeamSeatUsage } from "../subscriptions/team";
import { MOCK_COMPANY_ID, MOCK_COMPANY_NAME, MOCK_USER_NAME, MOCK_FIRST_PRODUCT_ID } from "./constants";

export { MOCK_COMPANY_ID, MOCK_COMPANY_NAME, MOCK_USER_NAME, MOCK_FIRST_PRODUCT_ID };

function daysAgo(days: number, hour = 10): Date {
  const date = new Date();
  date.setHours(hour, 15, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

function atTime(daysFromNow: number, hour: number, minute = 0): Date {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + daysFromNow);
  return date;
}

interface MockProductSeed {
  id: string;
  name: string;
  category: string;
  supplierCost: number;
  sellingPrice: number;
  competitionLevel: "LOW" | "MEDIUM" | "HIGH";
  estimatedDemand: "LOW" | "MEDIUM" | "HIGH";
  opportunityScore: number;
  marketAnalysis: string;
  productRecommendation: string;
  confidenceScore: number;
  evaluationStatus: EvaluationStatus;
  daysAgoCreated: number;
  nextStep: string | null;
  // Review time as { daysFromNow, hour, minute } — null means no review scheduled.
  review: { daysFromNow: number; hour: number; minute?: number } | null;
}

const MOCK_PRODUCT_SEEDS: MockProductSeed[] = [
  {
    id: MOCK_FIRST_PRODUCT_ID,
    name: "Resistance Bands Set",
    category: "SportsOutdoors",
    supplierCost: 3.5,
    sellingPrice: 22.99,
    competitionLevel: "LOW",
    estimatedDemand: "HIGH",
    opportunityScore: 92,
    marketAnalysis: encodeMarketAnalysis({
      category: "SportsOutdoors",
      score: 92,
      signals: [
        { category: "MARGIN_HEALTH", weight: 30, detail: "Excellent margin (50%+) — plenty of room to absorb fees and ad spend." },
        { category: "DEMAND_LEVEL", weight: 25, detail: "High estimated demand." },
        { category: "COMPETITION_LEVEL", weight: 20, detail: "Low competition — fewer sellers to out-price or out-rank." },
        { category: "PRICE_POSITIONING", weight: 8, detail: "Sweet-spot price range for considered marketplace purchases." },
      ],
      comboBonuses: [{ id: "golden_opportunity", bonus: 15 }],
      confidenceScore: 0.94,
    }),
    productRecommendation: "STRONG_OPPORTUNITY",
    confidenceScore: 0.94,
    evaluationStatus: EvaluationStatus.VALIDATED,
    daysAgoCreated: 1,
    nextStep: "Order a sample batch",
    review: { daysFromNow: 0, hour: 14 },
  },
  {
    id: "demo-product-2",
    name: "Bluetooth Smartwatch",
    category: "Electronics",
    supplierCost: 15,
    sellingPrice: 49.99,
    competitionLevel: "MEDIUM",
    estimatedDemand: "HIGH",
    opportunityScore: 78,
    marketAnalysis: encodeMarketAnalysis({
      category: "Electronics",
      score: 78,
      signals: [
        { category: "MARGIN_HEALTH", weight: 18, detail: "Healthy margin (30-50%)." },
        { category: "DEMAND_LEVEL", weight: 25, detail: "High estimated demand." },
        { category: "COMPETITION_LEVEL", weight: 0, detail: "Moderate competition." },
        { category: "PRICE_POSITIONING", weight: 0, detail: "Mid-range price point." },
      ],
      comboBonuses: [],
      confidenceScore: 0.81,
    }),
    productRecommendation: "WORTH_TESTING",
    confidenceScore: 0.81,
    evaluationStatus: EvaluationStatus.RESEARCHING,
    daysAgoCreated: 2,
    nextStep: "Check supplier MOQ",
    review: { daysFromNow: 0, hour: 10 },
  },
  {
    id: "demo-product-3",
    name: "Screen Protector 3-Pack",
    category: "Electronics",
    supplierCost: 0.8,
    sellingPrice: 4.99,
    competitionLevel: "HIGH",
    estimatedDemand: "MEDIUM",
    opportunityScore: 45,
    marketAnalysis: encodeMarketAnalysis({
      category: "Electronics",
      score: 45,
      signals: [
        { category: "MARGIN_HEALTH", weight: 18, detail: "Healthy margin (30-50%)." },
        { category: "DEMAND_LEVEL", weight: 8, detail: "Moderate estimated demand." },
        { category: "COMPETITION_LEVEL", weight: -20, detail: "High competition — crowded listings, likely price pressure." },
        { category: "PRICE_POSITIONING", weight: -8, detail: "Very low price point — shipping/fee costs eat a large share of each sale." },
      ],
      comboBonuses: [],
      confidenceScore: 0.63,
    }),
    productRecommendation: "PROCEED_WITH_CAUTION",
    confidenceScore: 0.63,
    evaluationStatus: EvaluationStatus.NEW,
    daysAgoCreated: 4,
    nextStep: null,
    review: null,
  },
  {
    id: "demo-product-4",
    name: "Ceramic Plant Pot Set",
    category: "HomeGarden",
    supplierCost: 6,
    sellingPrice: 28.99,
    competitionLevel: "MEDIUM",
    estimatedDemand: "MEDIUM",
    opportunityScore: 60,
    marketAnalysis: encodeMarketAnalysis({
      category: "HomeGarden",
      score: 60,
      signals: [
        { category: "MARGIN_HEALTH", weight: 18, detail: "Healthy margin (30-50%)." },
        { category: "DEMAND_LEVEL", weight: 8, detail: "Moderate estimated demand." },
        { category: "COMPETITION_LEVEL", weight: 0, detail: "Moderate competition." },
        { category: "PRICE_POSITIONING", weight: 0, detail: "Mid-range price point." },
      ],
      comboBonuses: [],
      confidenceScore: 0.9,
    }),
    productRecommendation: "WORTH_TESTING",
    confidenceScore: 0.9,
    evaluationStatus: EvaluationStatus.SOURCING,
    daysAgoCreated: 3,
    nextStep: "Negotiate bulk pricing",
    review: { daysFromNow: 0, hour: 16, minute: 30 },
  },
  {
    id: "demo-product-5",
    name: "Pet Grooming Glove",
    category: "PetSupplies",
    supplierCost: 2,
    sellingPrice: 12.99,
    competitionLevel: "HIGH",
    estimatedDemand: "HIGH",
    opportunityScore: 61,
    marketAnalysis: encodeMarketAnalysis({
      category: "PetSupplies",
      score: 61,
      signals: [
        { category: "MARGIN_HEALTH", weight: 18, detail: "Healthy margin (30-50%)." },
        { category: "DEMAND_LEVEL", weight: 25, detail: "High estimated demand." },
        { category: "COMPETITION_LEVEL", weight: -20, detail: "High competition — crowded listings, likely price pressure." },
        { category: "PRICE_POSITIONING", weight: 8, detail: "Sweet-spot price range for considered marketplace purchases." },
      ],
      comboBonuses: [],
      confidenceScore: 0.72,
    }),
    productRecommendation: "WORTH_TESTING",
    confidenceScore: 0.72,
    evaluationStatus: EvaluationStatus.NEW,
    daysAgoCreated: 6,
    nextStep: "Compare 3 suppliers",
    review: { daysFromNow: 3, hour: 9 },
  },
  {
    id: "demo-product-6",
    name: "Generic USB Cable",
    category: "Electronics",
    supplierCost: 0.6,
    sellingPrice: 3.99,
    competitionLevel: "HIGH",
    estimatedDemand: "LOW",
    opportunityScore: 25,
    marketAnalysis: encodeMarketAnalysis({
      category: "Electronics",
      score: 25,
      signals: [
        { category: "MARGIN_HEALTH", weight: 18, detail: "Healthy margin (30-50%)." },
        { category: "DEMAND_LEVEL", weight: -15, detail: "Low estimated demand — may be hard to move volume." },
        { category: "COMPETITION_LEVEL", weight: -20, detail: "High competition — crowded listings, likely price pressure." },
        { category: "PRICE_POSITIONING", weight: -8, detail: "Very low price point — shipping/fee costs eat a large share of each sale." },
      ],
      comboBonuses: [{ id: "saturated_low_demand", bonus: -15 }],
      confidenceScore: 0.58,
    }),
    productRecommendation: "HIGH_RISK",
    confidenceScore: 0.58,
    evaluationStatus: EvaluationStatus.REJECTED,
    daysAgoCreated: 8,
    nextStep: null,
    review: null,
  },
  {
    id: "demo-product-7",
    name: "Insulated Water Bottle",
    category: "SportsOutdoors",
    supplierCost: 4,
    sellingPrice: 24.99,
    competitionLevel: "LOW",
    estimatedDemand: "HIGH",
    opportunityScore: 95,
    marketAnalysis: encodeMarketAnalysis({
      category: "SportsOutdoors",
      score: 95,
      signals: [
        { category: "MARGIN_HEALTH", weight: 30, detail: "Excellent margin (50%+) — plenty of room to absorb fees and ad spend." },
        { category: "DEMAND_LEVEL", weight: 25, detail: "High estimated demand." },
        { category: "COMPETITION_LEVEL", weight: 20, detail: "Low competition — fewer sellers to out-price or out-rank." },
        { category: "PRICE_POSITIONING", weight: 8, detail: "Sweet-spot price range for considered marketplace purchases." },
      ],
      comboBonuses: [{ id: "golden_opportunity", bonus: 15 }],
      confidenceScore: 0.97,
    }),
    productRecommendation: "STRONG_OPPORTUNITY",
    confidenceScore: 0.97,
    evaluationStatus: EvaluationStatus.VALIDATED,
    daysAgoCreated: 0,
    nextStep: null,
    // Review time set despite being Validated, to demonstrate Today's Reviews correctly
    // excludes closed evaluations even when a stale reviewAt is still on the record.
    review: { daysFromNow: 0, hour: 11 },
  },
];

export const MOCK_PRODUCTS: Product[] = MOCK_PRODUCT_SEEDS.map((seed) => {
  const createdAt = daysAgo(seed.daysAgoCreated);
  const marginPct = Math.round(((seed.sellingPrice - seed.supplierCost) / seed.sellingPrice) * 10000) / 100;
  return {
    id: seed.id,
    companyId: MOCK_COMPANY_ID,
    name: seed.name,
    category: seed.category,
    supplierCost: seed.supplierCost as unknown as Product["supplierCost"],
    sellingPrice: seed.sellingPrice as unknown as Product["sellingPrice"],
    competitionLevel: seed.competitionLevel,
    estimatedDemand: seed.estimatedDemand,
    marginPct,
    opportunityScore: seed.opportunityScore,
    marketAnalysis: seed.marketAnalysis,
    productRecommendation: seed.productRecommendation,
    confidenceScore: seed.confidenceScore,
    evaluationStatus: seed.evaluationStatus,
    nextStep: seed.nextStep,
    reviewAt: seed.review ? atTime(seed.review.daysFromNow, seed.review.hour, seed.review.minute ?? 0) : null,
    createdById: null,
    isDemo: true,
    createdAt,
    updatedAt: createdAt,
  };
});

export function getMockDashboardStats(): DashboardStats {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalProducts = MOCK_PRODUCTS.length;
  const highOpportunityProducts = MOCK_PRODUCTS.filter((p) => p.opportunityScore >= STRONG_OPPORTUNITY_THRESHOLD).length;
  const newProductsToday = MOCK_PRODUCTS.filter((p) => p.createdAt >= today).length;
  const averageOpportunityScore = Math.round(MOCK_PRODUCTS.reduce((sum, p) => sum + p.opportunityScore, 0) / totalProducts);

  return { totalProducts, highOpportunityProducts, averageOpportunityScore, newProductsToday };
}

const RECENT_DAYS_WINDOW = 14;

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function dateKey(date: Date): string {
  return startOfDay(date).toISOString().slice(0, 10);
}

export function getMockProductsByDayChartData(): ProductsByDayPoint[] {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (RECENT_DAYS_WINDOW - 1));

  const counts = new Map<string, number>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setDate(day.getDate() + i);
    counts.set(dateKey(day), 0);
  }

  for (const product of MOCK_PRODUCTS) {
    const key = dateKey(product.createdAt);
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries()).map(([date, count]) => ({ date, count }));
}

const SCORE_BUCKETS = [
  { label: "0-39", min: 0, max: 39 },
  { label: "40-69", min: 40, max: 69 },
  { label: "70-84", min: 70, max: 84 },
  { label: "85-100", min: 85, max: 100 },
] as const;

export function getMockProductsByScoreChartData(): ProductsByScorePoint[] {
  return SCORE_BUCKETS.map((bucket) => ({
    range: bucket.label,
    count: MOCK_PRODUCTS.filter((p) => p.opportunityScore >= bucket.min && p.opportunityScore <= bucket.max).length,
  }));
}

export function getMockProductsByCategoryChartData(): ProductsByCategoryPoint[] {
  const counts = new Map<string, number>();
  for (const product of MOCK_PRODUCTS) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}

export function getMockValidationTrend(): ValidationTrendPoint[] {
  const since = startOfDay(new Date());
  since.setDate(since.getDate() - (RECENT_DAYS_WINDOW - 1));

  const totals = new Map<string, { total: number; validated: number }>();
  for (let i = 0; i < RECENT_DAYS_WINDOW; i += 1) {
    const day = new Date(since);
    day.setDate(day.getDate() + i);
    totals.set(dateKey(day), { total: 0, validated: 0 });
  }

  for (const product of MOCK_PRODUCTS) {
    const key = dateKey(product.createdAt);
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

const MOCK_ACTIVITY_LOG: { id: string; type: ActivityType; message: string; daysAgoCreated: number; productName: string | null; userName: string | null }[] = [
  { id: "activity-1", type: ActivityType.PRODUCT_CREATED, message: "New product analyzed.", daysAgoCreated: 0, productName: "Insulated Water Bottle", userName: null },
  { id: "activity-2", type: ActivityType.PRODUCT_ANALYZED, message: "Product scored 95/100 — high-opportunity threshold exceeded.", daysAgoCreated: 0, productName: "Insulated Water Bottle", userName: null },
  { id: "activity-3", type: ActivityType.NOTIFICATION_SENT, message: "High-opportunity alert sent via Slack and email.", daysAgoCreated: 0, productName: "Insulated Water Bottle", userName: null },
  { id: "activity-4", type: ActivityType.PRODUCT_VALIDATED, message: "Marked as Validated.", daysAgoCreated: 1, productName: "Resistance Bands Set", userName: "Jordan Reyes" },
  { id: "activity-5", type: ActivityType.PRODUCT_STATUS_CHANGED, message: "Status changed to Researching.", daysAgoCreated: 2, productName: "Bluetooth Smartwatch", userName: "Jordan Reyes" },
  { id: "activity-6", type: ActivityType.NOTE_ADDED, message: "Internal note added: \"Check supplier MOQ before committing.\"", daysAgoCreated: 2, productName: "Bluetooth Smartwatch", userName: "Jordan Reyes" },
  { id: "activity-7", type: ActivityType.PRODUCT_CREATED, message: "New product analyzed.", daysAgoCreated: 3, productName: "Ceramic Plant Pot Set", userName: null },
  { id: "activity-8", type: ActivityType.TEAM_MEMBER_ADDED, message: "Added a new team member to the workspace.", daysAgoCreated: 5, productName: null, userName: "Jordan Reyes" },
  { id: "activity-9", type: ActivityType.PRODUCT_CREATED, message: "New product analyzed.", daysAgoCreated: 6, productName: "Pet Grooming Glove", userName: null },
  { id: "activity-10", type: ActivityType.USER_LOGIN, message: "Signed in to the dashboard.", daysAgoCreated: 8, productName: null, userName: "Jordan Reyes" },
  { id: "activity-11", type: ActivityType.PRODUCT_STATUS_CHANGED, message: "Status changed to Sourcing.", daysAgoCreated: 1, productName: "Ceramic Plant Pot Set", userName: "Alex Kim" },
  { id: "activity-12", type: ActivityType.NOTE_ADDED, message: "Internal note added: \"Got updated supplier pricing.\"", daysAgoCreated: 3, productName: "Pet Grooming Glove", userName: "Alex Kim" },
  { id: "activity-13", type: ActivityType.PRODUCT_REJECTED, message: "Marked as Rejected — margin too thin.", daysAgoCreated: 4, productName: "Generic USB Cable", userName: "Morgan Diaz" },
];

export function getMockRecentActivity(take = 10): RecentActivityItem[] {
  return MOCK_ACTIVITY_LOG.slice(0, take).map((entry) => ({
    id: entry.id,
    type: entry.type,
    message: entry.message,
    createdAt: daysAgo(entry.daysAgoCreated),
    productName: entry.productName,
    userName: entry.userName,
  }));
}

export interface MockTeamMemberDetail {
  activity: RecentActivityItem[];
  leadsUpdated: number;
  notesAdded: number;
  salesStatusChanges: number;
  followUpsScheduled: number;
  lastLogin: Date | null;
  assignedLeads: number;
  wonLeads: number;
  lostLeads: number;
  followUpsDue: number;
  hotLeads: number;
  negotiating: number;
  conversionRate: number;
}

const MOCK_TEAM_MEMBER_NAMES: Record<string, string> = {
  "team-1": "Jordan Reyes",
  "team-2": "Alex Kim",
  "team-3": "Morgan Diaz",
};

export function getMockTeamMemberDetail(memberId: string): MockTeamMemberDetail {
  const name = MOCK_TEAM_MEMBER_NAMES[memberId] ?? null;
  const activity = getMockRecentActivity(MOCK_ACTIVITY_LOG.length).filter((entry) => entry.userName === name);

  return {
    activity,
    leadsUpdated: activity.filter((a) => a.type === ActivityType.PRODUCT_STATUS_CHANGED).length,
    notesAdded: activity.filter((a) => a.type === ActivityType.NOTE_ADDED).length,
    salesStatusChanges: activity.filter((a) => a.type === ActivityType.PRODUCT_STATUS_CHANGED).length,
    followUpsScheduled: activity.filter((a) => a.type === ActivityType.PRODUCT_CREATED).length,
    lastLogin: activity.find((a) => a.type === ActivityType.USER_LOGIN)?.createdAt ?? null,
    assignedLeads: 0,
    wonLeads: 0,
    lostLeads: 0,
    followUpsDue: 0,
    hotLeads: 0,
    negotiating: 0,
    conversionRate: 0,
  };
}

export function getMockGlobalRecentActivity(take = 20): GlobalRecentActivityItem[] {
  return getMockRecentActivity(take).map((entry) => ({ ...entry, companyName: MOCK_COMPANY_NAME }));
}

export function getMockTodaysReviews(): TodaysReviewItem[] {
  const start = startOfDay(new Date());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return MOCK_PRODUCTS.filter(
    (product) =>
      product.reviewAt != null &&
      product.reviewAt >= start &&
      product.reviewAt < end &&
      product.evaluationStatus !== EvaluationStatus.VALIDATED &&
      product.evaluationStatus !== EvaluationStatus.REJECTED,
  )
    .sort((a, b) => (a.reviewAt as Date).getTime() - (b.reviewAt as Date).getTime())
    .map((product) => ({ id: product.id, name: product.name, nextStep: product.nextStep, reviewAt: product.reviewAt as Date }));
}

export function getMockProductCategories(): string[] {
  return Array.from(new Set(MOCK_PRODUCTS.map((p) => p.category))).sort();
}

export function getMockProductsPage(filters: ProductsPageFilters): ProductsPageResult {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 10;
  const sortField = filters.sortField;
  const sortDirection = filters.sortDirection ?? "desc";

  let filtered = MOCK_PRODUCTS.slice();

  if (filters.evaluationStatus) filtered = filtered.filter((p) => p.evaluationStatus === filters.evaluationStatus);
  if (filters.category) filtered = filtered.filter((p) => p.category === filters.category);
  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(search) || p.category.toLowerCase().includes(search));
  }

  if (sortField) {
    filtered.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      let comparison = 0;
      if (aValue instanceof Date && bValue instanceof Date) comparison = aValue.getTime() - bValue.getTime();
      else if (typeof aValue === "number" && typeof bValue === "number") comparison = aValue - bValue;
      else comparison = String(aValue).localeCompare(String(bValue));
      return sortDirection === "asc" ? comparison : -comparison;
    });
  } else {
    // Same default as the real getProductsPage: highest opportunityScore first, newest
    // createdAt as the tiebreaker within a given score.
    filtered.sort((a, b) => b.opportunityScore - a.opportunityScore || b.createdAt.getTime() - a.createdAt.getTime());
  }

  const totalCount = filtered.length;
  const start = (page - 1) * pageSize;
  const products = filtered.slice(start, start + pageSize).map((p) => ({ ...p, createdBy: null }));

  return { products, totalCount, page, pageSize, totalPages: Math.max(1, Math.ceil(totalCount / pageSize)) };
}

export interface MockProductDetail extends Product {
  analyses: { id: string; score: number; createdAt: Date }[];
  activityLogs: { id: string; message: string; createdAt: Date }[];
  notes: { id: string; body: string; createdAt: Date; authorName: string }[];
}

export function getMockProductById(id: string): MockProductDetail | null {
  const product = MOCK_PRODUCTS.find((candidate) => candidate.id === id);
  if (!product) return null;

  if (product.id !== MOCK_FIRST_PRODUCT_ID) {
    return { ...product, analyses: [], activityLogs: [], notes: [] };
  }

  return {
    ...product,
    analyses: [
      { id: "score-1", score: 62, createdAt: daysAgo(1, 9) },
      { id: "score-2", score: 92, createdAt: daysAgo(1, 11) },
    ],
    activityLogs: [
      { id: "product-activity-1", message: "Product analyzed.", createdAt: daysAgo(1, 9) },
      { id: "product-activity-2", message: "Marked as Validated.", createdAt: daysAgo(1, 11) },
    ],
    notes: [
      {
        id: "note-1",
        body: "Checked supplier reviews — solid track record, ordering a sample.",
        createdAt: daysAgo(0, 8),
        authorName: MOCK_USER_NAME,
      },
    ],
  };
}

export const MOCK_TEAM_OWNER_USER_ID = "mock-user-jordan";

export const MOCK_TEAM_MEMBERS: TeamMemberRow[] = [
  { id: "team-1", email: "jordan.reyes@brightfieldgroup.com", role: "ADMIN", status: "ACTIVE", userId: MOCK_TEAM_OWNER_USER_ID, mustChangePassword: false },
  { id: "team-2", email: "alex.kim@brightfieldgroup.com", role: "USER", status: "ACTIVE", userId: "mock-user-alex", mustChangePassword: false },
  { id: "team-3", email: "morgan.diaz@brightfieldgroup.com", role: "USER", status: "ACTIVE", userId: "mock-user-morgan", mustChangePassword: true },
];

// 3 active members (one still pending its first password change) against a STARTER-sized plan.
export const MOCK_TEAM_SEAT_USAGE: TeamSeatUsage = { used: 3, limit: 5, atLimit: false };

export const MOCK_LAST_ACTIVE_BY_USER_ID: Record<string, string> = {
  [MOCK_TEAM_OWNER_USER_ID]: "Today",
  "mock-user-alex": "Yesterday",
};

export const MOCK_API_KEYS: ApiKeyRow[] = [
  {
    id: "key-1",
    name: "Zapier Sync",
    keyPrefix: "sk_live_7f2a",
    createdAtLabel: "Jun 12, 2026",
    lastUsedLabel: "Jul 1, 2026, 9:14 AM",
    isRevoked: false,
  },
  {
    id: "key-2",
    name: "Legacy Integration",
    keyPrefix: "sk_live_1c9d",
    createdAtLabel: "Feb 3, 2026",
    lastUsedLabel: "Never",
    isRevoked: true,
  },
];

export const MOCK_NOTIFICATION_SETTINGS = {
  adminEmail: "jordan.reyes@brightfieldgroup.com",
  slackEnabled: true,
  slackUrl: "https://hooks.slack.com/services/T00000/B00000/xxxxxxxxxxxxxxxxxxxxxxxx",
  webhookEnabled: false,
  webhookUrl: "",
};

export function getMockPlatformSummary(): PlatformSummary {
  return {
    totalCompanies: 42,
    totalUsers: 187,
    totalProducts: 3641,
    highOpportunityProducts: 512,
    totalNotificationsSent: 9284,
    notificationsByChannel: [
      { channel: "EMAIL", count: 4102 },
      { channel: "SLACK", count: 2837 },
      { channel: "WHATSAPP", count: 1590 },
      { channel: "WEBHOOK", count: 512 },
      { channel: "SMS", count: 243 },
    ],
  };
}

const FORECAST_MONTHS_WINDOW = 6;

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function getMockGlobalProductVolumeForecast(): GlobalProductVolumeForecastPoint[] {
  const since = startOfMonth(new Date());
  since.setMonth(since.getMonth() - (FORECAST_MONTHS_WINDOW - 1));

  const monthlyNewProducts = [412, 458, 501, 489, 560, 612];
  let cumulative = 1609;

  return Array.from({ length: FORECAST_MONTHS_WINDOW }, (_, i) => {
    const month = new Date(since);
    month.setMonth(month.getMonth() + i);
    const newProducts = monthlyNewProducts[i] ?? 0;
    cumulative += newProducts;
    return { month: monthKey(month), newProducts, cumulativeProducts: cumulative };
  });
}

export function getMockGlobalCategoryOpportunityMatrix(): GlobalCategoryOpportunityPoint[] {
  return [
    { category: "SportsOutdoors", opportunityValue: 48210, productCount: 612 },
    { category: "Electronics", opportunityValue: 39870, productCount: 548 },
    { category: "HomeGarden", opportunityValue: 27650, productCount: 341 },
    { category: "PetSupplies", opportunityValue: 21430, productCount: 289 },
    { category: "BabyKids", opportunityValue: 16920, productCount: 245 },
  ].sort((a, b) => b.opportunityValue - a.opportunityValue);
}

export function getMockGlobalAlertResponseSpeedMetrics(): GlobalAlertResponseSpeedMetrics {
  return {
    buckets: [
      { bucket: "<10s", count: 1820 },
      { bucket: "10-30s", count: 940 },
      { bucket: "30-60s", count: 312 },
      { bucket: ">60s", count: 118 },
    ],
    averageSeconds: 18,
    sampleSize: 3190,
  };
}

export interface MockCompanyRow {
  id: string;
  name: string;
  userCount: number;
  productCount: number;
  createdAt: Date;
}

export const MOCK_COMPANIES: MockCompanyRow[] = [
  { id: MOCK_COMPANY_ID, name: MOCK_COMPANY_NAME, userCount: 3, productCount: MOCK_PRODUCTS.length, createdAt: daysAgo(180) },
  { id: "demo-company-2", name: "Northgate Imports", userCount: 5, productCount: 289, createdAt: daysAgo(240) },
  { id: "demo-company-3", name: "Harborview Sourcing", userCount: 2, productCount: 341, createdAt: daysAgo(120) },
  { id: "demo-company-4", name: "Sunrise Product Co.", userCount: 8, productCount: 245, createdAt: daysAgo(300) },
];
