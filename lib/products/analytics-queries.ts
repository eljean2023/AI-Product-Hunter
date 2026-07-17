import { prisma } from "../prisma";
import { ActivityType } from "../../generated/prisma/client";

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

const FORECAST_MONTHS_WINDOW = 6;

export interface ProductVolumeForecastPoint {
  month: string;
  newProducts: number;
  cumulativeProducts: number;
}

// "Forecast" here is historical monthly accumulation, not a projected/predictive model —
// cumulativeProducts is the running total products-analyzed-to-date at the end of each month.
export async function getProductVolumeForecast(companyId: string): Promise<ProductVolumeForecastPoint[]> {
  const since = startOfMonth(new Date());
  since.setMonth(since.getMonth() - (FORECAST_MONTHS_WINDOW - 1));

  const [productsInWindow, baselineCount] = await Promise.all([
    prisma.product.findMany({ where: { companyId, createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.product.count({ where: { companyId, createdAt: { lt: since } } }),
  ]);

  const monthlyCounts = new Map<string, number>();
  for (let i = 0; i < FORECAST_MONTHS_WINDOW; i += 1) {
    const month = new Date(since);
    month.setMonth(month.getMonth() + i);
    monthlyCounts.set(monthKey(month), 0);
  }

  for (const product of productsInWindow) {
    const key = monthKey(product.createdAt);
    monthlyCounts.set(key, (monthlyCounts.get(key) ?? 0) + 1);
  }

  let cumulative = baselineCount;
  return Array.from(monthlyCounts.entries()).map(([month, newProducts]) => {
    cumulative += newProducts;
    return { month, newProducts, cumulativeProducts: cumulative };
  });
}

export interface CategoryOpportunityPoint {
  category: string;
  opportunityValue: number;
  productCount: number;
}

// opportunityValue is the sum of opportunityScore per category — a proxy for which category is
// driving the most high-quality (high-score) volume, not just raw count.
export async function getCategoryOpportunityMatrix(companyId: string): Promise<CategoryOpportunityPoint[]> {
  const grouped = await prisma.product.groupBy({
    by: ["category"],
    where: { companyId },
    _sum: { opportunityScore: true },
    _count: { _all: true },
  });

  return grouped
    .map((group) => ({
      category: group.category,
      opportunityValue: group._sum.opportunityScore ?? 0,
      productCount: group._count._all,
    }))
    .sort((a, b) => b.opportunityValue - a.opportunityValue);
}

const RESPONSE_SPEED_BUCKETS = [
  { label: "<10s", maxSeconds: 10 },
  { label: "10-30s", maxSeconds: 30 },
  { label: "30-60s", maxSeconds: 60 },
  { label: ">60s", maxSeconds: Infinity },
] as const;

export interface ResponseSpeedBucketPoint {
  bucket: string;
  count: number;
}

export interface AlertResponseSpeedMetrics {
  buckets: ResponseSpeedBucketPoint[];
  averageSeconds: number;
  sampleSize: number;
}

// Latency = time from Product.createdAt (analyzed) to the earliest NOTIFICATION_SENT
// ActivityLog row for that product (alert dispatch). Only the first dispatch per product
// counts, since that's what determines how fast a team could have been alerted.
export async function getAlertResponseSpeedMetrics(companyId: string): Promise<AlertResponseSpeedMetrics> {
  const dispatchLogs = await prisma.activityLog.findMany({
    where: { companyId, type: ActivityType.NOTIFICATION_SENT, productId: { not: null } },
    select: { productId: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const emptyBuckets = RESPONSE_SPEED_BUCKETS.map((bucket) => ({ bucket: bucket.label, count: 0 }));
  if (dispatchLogs.length === 0) {
    return { buckets: emptyBuckets, averageSeconds: 0, sampleSize: 0 };
  }

  const firstDispatchByProduct = new Map<string, Date>();
  for (const log of dispatchLogs) {
    if (!log.productId || firstDispatchByProduct.has(log.productId)) continue;
    firstDispatchByProduct.set(log.productId, log.createdAt);
  }

  const products = await prisma.product.findMany({
    where: { id: { in: Array.from(firstDispatchByProduct.keys()) } },
    select: { id: true, createdAt: true },
  });
  const productCreatedAt = new Map(products.map((product) => [product.id, product.createdAt]));

  const bucketCounts = new Map(RESPONSE_SPEED_BUCKETS.map((bucket) => [bucket.label, 0]));
  let totalSeconds = 0;
  let sampleSize = 0;

  for (const [productId, dispatchedAt] of firstDispatchByProduct) {
    const createdAt = productCreatedAt.get(productId);
    if (!createdAt) continue;

    const seconds = Math.max(0, (dispatchedAt.getTime() - createdAt.getTime()) / 1000);
    totalSeconds += seconds;
    sampleSize += 1;

    const bucket = RESPONSE_SPEED_BUCKETS.find((candidate) => seconds <= candidate.maxSeconds) ?? RESPONSE_SPEED_BUCKETS.at(-1)!;
    bucketCounts.set(bucket.label, (bucketCounts.get(bucket.label) ?? 0) + 1);
  }

  return {
    buckets: RESPONSE_SPEED_BUCKETS.map((bucket) => ({ bucket: bucket.label, count: bucketCounts.get(bucket.label) ?? 0 })),
    averageSeconds: sampleSize > 0 ? Math.round(totalSeconds / sampleSize) : 0,
    sampleSize,
  };
}

export interface PushSubscriptionStats {
  totalRegistered: number;
  totalActive: number;
  iosActive: number;
  androidActive: number;
}

export async function getPushSubscriptionStats(companyId: string): Promise<PushSubscriptionStats> {
  const [totalRegistered, totalActive, iosActive, androidActive] = await Promise.all([
    prisma.universalPushSubscription.count({ where: { companyId } }),
    prisma.universalPushSubscription.count({ where: { companyId, status: "ACTIVE" } }),
    prisma.universalPushSubscription.count({ where: { companyId, status: "ACTIVE", platformType: "IOS" } }),
    prisma.universalPushSubscription.count({ where: { companyId, status: "ACTIVE", platformType: "ANDROID" } }),
  ]);

  return { totalRegistered, totalActive, iosActive, androidActive };
}
