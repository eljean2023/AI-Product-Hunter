"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { prisma } from "../../../lib/prisma";
import { signIn } from "../../../lib/auth/auth";
import { RateLimitedSignInError } from "../../../lib/auth/credentials";
import { hashPassword } from "../../../lib/auth/password";
import { hashToken } from "../../../lib/auth/tokens";
import { getTeamSeatUsage } from "../../../lib/subscriptions/team";
import { acceptInviteSchema } from "../../../lib/validation/auth.schemas";
import { ActivityType } from "../../../generated/prisma/client";
import type { AuthActionState } from "../auth-state";

export async function acceptInviteAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = acceptInviteSchema.safeParse({
    token: formData.get("token"),
    name: formData.get("name"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      (fieldErrors[field] ??= []).push(issue.message);
    }
    return { status: "error", errorCode: "VALIDATION_ERROR", fieldErrors };
  }

  const { token, name, password } = parsed.data;
  const tokenHash = hashToken(token);

  const invite = await prisma.teamMember.findFirst({
    where: {
      inviteTokenHash: tokenHash,
      status: "INVITED",
      inviteTokenExpiresAt: { gt: new Date() },
    },
  });
  if (!invite) {
    return { status: "error", errorCode: "INVALID_TOKEN" };
  }

  // Race protection: seats can fill up between the invite being sent and it being accepted —
  // same limit the invite action itself checks (lib/subscriptions/team.ts).
  const seats = await getTeamSeatUsage(invite.companyId);
  if (seats.atLimit) {
    return { status: "error", errorCode: "SEAT_LIMIT_REACHED" };
  }

  const existingUser = await prisma.user.findUnique({ where: { email: invite.email } });
  // A previously-removed collaborator's User row is kept, deactivated, for attribution (see
  // removeTeamMemberAction) — email stays globally unique, so re-inviting them must reactivate
  // that same row rather than being permanently blocked by it.
  const isReactivation = existingUser?.companyId === invite.companyId && existingUser.deactivatedAt !== null;
  if (existingUser && !isReactivation) {
    return { status: "error", errorCode: "EMAIL_TAKEN" };
  }

  const passwordHash = await hashPassword(password);

  await prisma.$transaction(async (tx) => {
    const user = isReactivation
      ? await tx.user.update({
          where: { id: existingUser!.id },
          data: { name, passwordHash, role: invite.role, deactivatedAt: null },
        })
      : await tx.user.create({
          data: { name, email: invite.email, passwordHash, role: invite.role, companyId: invite.companyId },
        });
    await tx.teamMember.update({
      where: { id: invite.id },
      data: {
        status: "ACTIVE",
        userId: user.id,
        joinedAt: new Date(),
        inviteTokenHash: null,
        inviteTokenExpiresAt: null,
      },
    });
    await tx.activityLog.create({
      data: {
        companyId: invite.companyId,
        userId: user.id,
        type: ActivityType.USER_REGISTERED,
        message: `${user.name} accepted the team invite and joined the workspace.`,
      },
    });
  });

  try {
    await signIn("credentials", { email: invite.email, password, redirect: false });
  } catch (err) {
    if (err instanceof RateLimitedSignInError) {
      return { status: "error", errorCode: "RATE_LIMITED" };
    }
    if (err instanceof AuthError) {
      return { status: "error", errorCode: "GENERIC_ERROR" };
    }
    throw err;
  }

  redirect("/dashboard");
}
