import { CredentialsSignin } from "next-auth";
import { prisma } from "../prisma";
import { verifyPassword } from "./password";
import type { LoginPayload } from "../validation/auth.schemas";
import type { User } from "../../generated/prisma/client";

// Thrown by auth.ts's authorize() when the per-IP rate limit is hit, instead of the plain
// null/generic-failure path — lets loginAction/registerAction (app/(auth)/actions.ts) tell
// "too many attempts" apart from "wrong password" so the UI can show the right message.
export class RateLimitedSignInError extends CredentialsSignin {
  code = "rate_limited";
}

// The one place email+password is actually checked against the database — used by both the
// web Credentials provider (auth.ts's authorize()) and the mobile login route
// (app/api/mobile/auth/login), so there is exactly one implementation of "is this a valid
// login" for the whole app, not two copies that could drift.
export async function verifyCredentials(credentials: LoginPayload): Promise<User | null> {
  const user = await prisma.user.findUnique({ where: { email: credentials.email } });
  if (!user) return null;

  const isValidPassword = await verifyPassword(credentials.password, user.passwordHash);
  if (!isValidPassword) return null;

  // A removed team member's User row is kept (for LeadNote/ActivityLog attribution) but
  // soft-disabled via deactivatedAt (see team-actions.ts removeTeamMemberAction) — reject the
  // same as a wrong password so a removed collaborator can't tell whether their account still
  // exists.
  if (user.deactivatedAt) return null;

  return user;
}
