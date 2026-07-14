"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { hashPassword } from "../../../lib/auth/password";
import { generateTempPassword } from "../../../lib/auth/generate-password";
import { sendWelcomeTeamMemberEmail } from "../../../lib/notifications/send";
import { emitTenantNotification } from "../../../lib/tenant-notifications/emit";
import { getTeamSeatUsage } from "../../../lib/subscriptions/team";
import { createTeamMemberSchema } from "../../../lib/validation/auth.schemas";
import { getAppUrl } from "../../../lib/url";
import { ActivityType } from "../../../generated/prisma/client";
import type { TeamMemberSettingsState } from "./team-member-settings-state";

export async function createTeamMemberAction(
  _prevState: TeamMemberSettingsState,
  formData: FormData,
): Promise<TeamMemberSettingsState> {
  const session = await requireAdminAction();
  const companyId = session.user.companyId;

  const parsed = createTeamMemberSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { status: "error", errorMessage: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const { name, email } = parsed.data;
  const password = generateTempPassword();

  // User.email is globally unique (not just per-company) — an active account anywhere
  // blocks creation here the same way the old invite flow's EMAIL_TAKEN check did.
  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true, deactivatedAt: true } });
  if (existingUser && existingUser.deactivatedAt === null) {
    return { status: "error", errorMessage: "This person is already on your team." };
  }

  // Re-check on every creation (not just once) since a company can hit its seat cap between
  // requests — the same DB-column-driven plan limit (SubscriptionPlan.maxUsers) the Team page
  // usage meter reads from, see lib/subscriptions/team.ts.
  const seats = await getTeamSeatUsage(companyId);
  if (seats.atLimit) {
    return {
      status: "error",
      errorMessage: `Your plan allows ${seats.limit} team member${seats.limit === 1 ? "" : "s"}. Upgrade your plan to add more.`,
    };
  }

  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { name: true } });
  const passwordHash = await hashPassword(password);

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { name, email, passwordHash, role: "USER", companyId, mustChangePassword: true },
    });
    await tx.teamMember.create({
      data: { companyId, email, role: "USER", status: "ACTIVE", userId: user.id, joinedAt: new Date() },
    });
    await tx.activityLog.create({
      data: {
        companyId,
        userId: session.user.id,
        type: ActivityType.TEAM_MEMBER_ADDED,
        message: `${session.user.name} added ${name} to the team.`,
      },
    });
  });

  const loginUrl = `${getAppUrl()}/login`;
  await sendWelcomeTeamMemberEmail(email, name, company?.name ?? "your team", loginUrl, password);

  await emitTenantNotification({
    type: "TEAM_MEMBER_ADDED",
    companyId,
    metadata: { email, addedBy: session.user.name },
  });

  revalidatePath("/dashboard/team");
  // Returned once so the UI can show a "save this password" dialog — the admin's fallback if
  // the welcome email never arrives (see sendWelcomeTeamMemberEmail's delivery-failure note).
  return { status: "success", tempPassword: password, memberEmail: email, memberName: name };
}

export async function removeTeamMemberAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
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
