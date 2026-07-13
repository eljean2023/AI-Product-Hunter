"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { sendTeamInviteEmail } from "../../../lib/notifications/send";
import { emitTenantNotification } from "../../../lib/tenant-notifications/emit";
import { generateToken } from "../../../lib/auth/tokens";
import { getTeamSeatUsage } from "../../../lib/subscriptions/team";
import { ActivityType, UserRole } from "../../../generated/prisma/client";
import type { TeamMemberSettingsState } from "./team-member-settings-state";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVITABLE_ROLES = new Set<string>([UserRole.USER, UserRole.ADMIN]);
const INVITE_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function inviteTeamMemberAction(
  _prevState: TeamMemberSettingsState,
  formData: FormData,
): Promise<TeamMemberSettingsState> {
  const session = await requireAdmin();
  const companyId = session.user.companyId;

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "USER");

  if (!EMAIL_REGEX.test(email)) {
    return { status: "error", errorMessage: "Enter a valid email address." };
  }
  // Never allow granting SUPER_ADMIN through this form — it's a platform-operator role,
  // provisioned manually, not something a tenant admin can hand out.
  if (!INVITABLE_ROLES.has(role)) {
    return { status: "error", errorMessage: "Invalid role." };
  }

  const existingActiveUser = await prisma.user.findFirst({
    where: { companyId, email, deactivatedAt: null },
    select: { id: true },
  });
  if (existingActiveUser) {
    return { status: "error", errorMessage: "This person is already on your team." };
  }

  // Re-check on every invite (not just once) since a company can hit its seat cap between
  // invites — the same DB-column-driven plan limit (SubscriptionPlan.maxUsers) the Team page
  // usage meter reads from, see lib/subscriptions/team.ts.
  const seats = await getTeamSeatUsage(companyId);
  if (seats.atLimit) {
    return {
      status: "error",
      errorMessage: `Your plan allows ${seats.limit} team member${seats.limit === 1 ? "" : "s"}. Upgrade your plan to invite more.`,
    };
  }

  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { name: true } });

  const { token, tokenHash, expiresAt } = generateToken(INVITE_TOKEN_TTL_MS);

  await prisma.teamMember.upsert({
    where: { companyId_email: { companyId, email } },
    create: {
      companyId,
      email,
      role: role as UserRole,
      status: "INVITED",
      inviteTokenHash: tokenHash,
      inviteTokenExpiresAt: expiresAt,
    },
    update: {
      role: role as UserRole,
      status: "INVITED",
      invitedAt: new Date(),
      inviteTokenHash: tokenHash,
      inviteTokenExpiresAt: expiresAt,
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const inviteUrl = `${baseUrl}/invite/${token}`;

  await sendTeamInviteEmail(email, company?.name ?? "your team", session.user.name ?? "An admin", inviteUrl);

  await prisma.activityLog.create({
    data: {
      companyId,
      userId: session.user.id,
      type: ActivityType.TEAM_MEMBER_INVITED,
      message: `${session.user.name} invited ${email} to join the team.`,
    },
  });

  await emitTenantNotification({
    type: "TEAM_MEMBER_INVITED",
    companyId,
    metadata: { email, invitedBy: session.user.name },
  });

  revalidatePath("/dashboard/team");
  return { status: "success" };
}

export async function removeTeamMemberAction(formData: FormData): Promise<void> {
  const session = await requireAdmin();
  const companyId = session.user.companyId;
  const memberId = String(formData.get("memberId") ?? "");
  if (!memberId) return;

  const member = await prisma.teamMember.findFirst({ where: { id: memberId, companyId } });
  if (!member) return;

  // Defense in depth: the Team page never renders a remove button for the owner's row or for
  // the caller's own row (you can't remove yourself), but this guards the action itself
  // against a forged request. "Owner" = the earliest-created active user in the company.
  if (member.userId) {
    if (member.userId === session.user.id) return;
    const owner = await prisma.user.findFirst({
      where: { companyId, deactivatedAt: null },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    if (owner && owner.id === member.userId) return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.teamMember.updateMany({
      where: { id: memberId, companyId },
      data: { status: "REMOVED" },
    });
    // Soft-disable rather than delete — LeadNote/ActivityLog rows keep pointing at this user
    // so past attribution ("Carlos added this note") survives their removal from the team.
    if (member.userId) {
      await tx.user.update({ where: { id: member.userId }, data: { deactivatedAt: new Date() } });
    }
  });

  await prisma.activityLog.create({
    data: {
      companyId,
      userId: session.user.id,
      type: ActivityType.TEAM_MEMBER_REMOVED,
      message: `${session.user.name} removed ${member.email} from the team.`,
    },
  });

  await emitTenantNotification({
    type: "TEAM_MEMBER_REMOVED",
    companyId,
    metadata: { email: member.email, removedBy: session.user.name },
  });

  revalidatePath("/dashboard/team");
}
