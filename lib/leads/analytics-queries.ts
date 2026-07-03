import { prisma } from "../prisma";
import { ActivityType } from "../../generated/prisma/client";

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

const FORECAST_MONTHS_WINDOW = 6;

export interface LeadVolumeForecastPoint {
  month: string;
  newLeads: number;
  cumulativeLeads: number;
}

// "Forecast" here is historical monthly accumulation (per Phase 2 spec), not a
// projected/predictive model — cumulativeLeads is the running total leads-to-date
// at the end of each month.
export async function getLeadVolumeForecast(companyId: string): Promise<LeadVolumeForecastPoint[]> {
  const since = startOfMonth(new Date());
  since.setMonth(since.getMonth() - (FORECAST_MONTHS_WINDOW - 1));

  const [leadsInWindow, baselineCount] = await Promise.all([
    prisma.lead.findMany({ where: { companyId, createdAt: { gte: since } }, select: { createdAt: true } }),
    prisma.lead.count({ where: { companyId, createdAt: { lt: since } } }),
  ]);

  const monthlyCounts = new Map<string, number>();
  for (let i = 0; i < FORECAST_MONTHS_WINDOW; i += 1) {
    const month = new Date(since);
    month.setMonth(month.getMonth() + i);
    monthlyCounts.set(monthKey(month), 0);
  }

  for (const lead of leadsInWindow) {
    const key = monthKey(lead.createdAt);
    monthlyCounts.set(key, (monthlyCounts.get(key) ?? 0) + 1);
  }

  let cumulative = baselineCount;
  return Array.from(monthlyCounts.entries()).map(([month, newLeads]) => {
    cumulative += newLeads;
    return { month, newLeads, cumulativeLeads: cumulative };
  });
}

export interface IndustryPipelinePoint {
  industry: string;
  pipelineValue: number;
  leadCount: number;
}

// pipelineValue is the sum of leadScore per niche — a proxy for revenue-weighted
// pipeline since the schema has no direct deal-value field, letting us rank niches
// by which one is driving the most qualified (high-score) volume, not just raw count.
export async function getIndustryPipelineMatrix(companyId: string): Promise<IndustryPipelinePoint[]> {
  const grouped = await prisma.lead.groupBy({
    by: ["nicho"],
    where: { companyId },
    _sum: { leadScore: true },
    _count: { _all: true },
  });

  return grouped
    .map((group) => ({
      industry: group.nicho,
      pipelineValue: group._sum.leadScore ?? 0,
      leadCount: group._count._all,
    }))
    .sort((a, b) => b.pipelineValue - a.pipelineValue);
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

export interface AgentResponseSpeedMetrics {
  buckets: ResponseSpeedBucketPoint[];
  averageSeconds: number;
  sampleSize: number;
}

// Latency = time from Lead.createdAt (capture) to the earliest NOTIFICATION_SENT
// ActivityLog row for that lead (push dispatch), per the schema's Lead <-> ActivityLog
// relation. Only the first dispatch per lead counts, since that's what determines how
// fast a rep could have been alerted.
export async function getAgentResponseSpeedMetrics(companyId: string): Promise<AgentResponseSpeedMetrics> {
  const dispatchLogs = await prisma.activityLog.findMany({
    where: { companyId, type: ActivityType.NOTIFICATION_SENT, leadId: { not: null } },
    select: { leadId: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  const emptyBuckets = RESPONSE_SPEED_BUCKETS.map((bucket) => ({ bucket: bucket.label, count: 0 }));
  if (dispatchLogs.length === 0) {
    return { buckets: emptyBuckets, averageSeconds: 0, sampleSize: 0 };
  }

  const firstDispatchByLead = new Map<string, Date>();
  for (const log of dispatchLogs) {
    if (!log.leadId || firstDispatchByLead.has(log.leadId)) continue;
    firstDispatchByLead.set(log.leadId, log.createdAt);
  }

  const leads = await prisma.lead.findMany({
    where: { id: { in: Array.from(firstDispatchByLead.keys()) } },
    select: { id: true, createdAt: true },
  });
  const leadCreatedAt = new Map(leads.map((lead) => [lead.id, lead.createdAt]));

  const bucketCounts = new Map(RESPONSE_SPEED_BUCKETS.map((bucket) => [bucket.label, 0]));
  let totalSeconds = 0;
  let sampleSize = 0;

  for (const [leadId, dispatchedAt] of firstDispatchByLead) {
    const createdAt = leadCreatedAt.get(leadId);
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
