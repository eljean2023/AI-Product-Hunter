import { prisma } from "../prisma";
import { verifyPassword } from "./password";
import type { LoginPayload } from "../validation/auth.schemas";
import type { User } from "../../generated/prisma/client";

// The one place email+password is actually checked against the database — used by both the
// web Credentials provider (auth.ts's authorize()) and the mobile login route
// (app/api/mobile/auth/login), so there is exactly one implementation of "is this a valid
// login" for the whole app, not two copies that could drift.
export async function verifyCredentials(credentials: LoginPayload): Promise<User | null> {
  const user = await prisma.user.findUnique({ where: { email: credentials.email } });
  if (!user) return null;

  const isValidPassword = await verifyPassword(credentials.password, user.passwordHash);
  if (!isValidPassword) return null;

  return user;
}
