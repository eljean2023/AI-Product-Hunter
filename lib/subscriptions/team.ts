import { prisma } from "../prisma";
import { getCompanyFeatureFlags } from "./features";

export interface TeamSeatUsage {
  used: number;
  invited: number;
  limit: number | null;
  atLimit: boolean;
}

// Single source of truth for "how many seats does this company have left" — consumed by the
// invite action, the accept-invite action (race protection), and the Team page's usage meter.
// `limit` comes straight from SubscriptionPlan.maxUsers via getCompanyFeatureFlags(), the same
// DB-column-driven pattern already used for that field (unlike the hardcoded LEAD_LIMITS map in
// lib/subscriptions/limits.ts) — so raising a plan's seat count never requires a code change.
export async function getTeamSeatUsage(companyId: string): Promise<TeamSeatUsage> {
  const [{ maxUsers: limit }, used, invited] = await Promise.all([
    getCompanyFeatureFlags(companyId),
    prisma.user.count({ where: { companyId, deactivatedAt: null } }),
    prisma.teamMember.count({ where: { companyId, status: "INVITED" } }),
  ]);

  return {
    used,
    invited,
    limit,
    atLimit: limit !== null && used + invited >= limit,
  };
}
