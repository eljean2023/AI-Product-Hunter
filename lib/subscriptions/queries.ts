import { prisma } from "../prisma";
import { SubscriptionStatus } from "../../generated/prisma/client";

export async function getMrr(): Promise<number> {
  const [groups, plans] = await Promise.all([
    prisma.company.groupBy({
      by: ["subscriptionPlanCode"],
      where: { subscriptionStatus: SubscriptionStatus.ACTIVE },
      _count: { _all: true },
    }),
    prisma.subscriptionPlan.findMany(),
  ]);
  const priceByCode = new Map(plans.map((plan) => [plan.code, Number(plan.monthlyPrice)]));
  return groups.reduce((sum, group) => sum + (priceByCode.get(group.subscriptionPlanCode) ?? 0) * group._count._all, 0);
}

export interface SubscriptionCounts {
  active: number;
  trial: number;
  pastDue: number;
  canceled: number;
  expired: number;
}

export async function getSubscriptionCounts(): Promise<SubscriptionCounts> {
  const [active, trial, pastDue, canceled, expired] = await Promise.all([
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.ACTIVE } }),
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.TRIAL } }),
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.PAST_DUE } }),
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.CANCELED } }),
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.EXPIRED } }),
  ]);
  return { active, trial, pastDue, canceled, expired };
}

// Approximation: companies canceled in the last 30 days divided by (currently-active +
// those cancellations) — a true cohort-based churn rate would need a historical snapshot
// table this app doesn't have yet.
export async function getChurnRate(): Promise<number> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [canceledRecently, active] = await Promise.all([
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.CANCELED, canceledAt: { gte: thirtyDaysAgo } } }),
    prisma.company.count({ where: { subscriptionStatus: SubscriptionStatus.ACTIVE } }),
  ]);
  const denominator = active + canceledRecently;
  return denominator === 0 ? 0 : canceledRecently / denominator;
}

export interface BillingHistoryEntry {
  id: string;
  stripePaymentId: string;
  stripeSubscriptionId: string | null;
  amount: number;
  currency: string;
  status: string;
  createdAt: Date;
}

export async function getBillingHistoryForCompany(companyId: string, limit = 20): Promise<BillingHistoryEntry[]> {
  const rows = await prisma.subscriptionPayment.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      stripePaymentId: true,
      stripeSubscriptionId: true,
      amount: true,
      currency: true,
      status: true,
      createdAt: true,
    },
  });
  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function getRevenueThisMonth(): Promise<number> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const result = await prisma.subscriptionPayment.aggregate({
    where: { status: "COMPLETED", createdAt: { gte: startOfMonth } },
    _sum: { amount: true },
  });
  return Number(result._sum.amount ?? 0);
}
