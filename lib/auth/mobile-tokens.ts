import { randomBytes, createHash } from "crypto";
import { encode } from "next-auth/jwt";
import { prisma } from "../prisma";
import { getAuthSecret } from "./secret";
import { MOBILE_JWT_SALT } from "./mobile-session";
import type { User } from "../../generated/prisma/client";

// Short-lived: unlike the web's 30-day session cookie, a mobile access token is meant to expire
// quickly and be silently renewed via the refresh token below (see rotateMobileSession).
const ACCESS_TOKEN_MAX_AGE_SECONDS = 15 * 60; // 15 minutes
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const REFRESH_TOKEN_BYTES = 32;

type SessionUser = Pick<User, "id" | "email" | "name" | "role" | "companyId">;

export interface PublicMobileUser {
  id: string;
  email: string;
  name: string;
  role: string;
  companyId: string;
}

export interface MobileAuthResult {
  accessToken: string;
  refreshToken: string;
  user: PublicMobileUser;
}

export interface MobileRefreshResult {
  accessToken: string;
  refreshToken: string;
}

function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function toPublicUser(user: SessionUser): PublicMobileUser {
  return { id: user.id, email: user.email, name: user.name, role: user.role, companyId: user.companyId };
}

// Mints a real Auth.js session JWT via the same encode() call, secret, and salt the web cookie
// uses — just short-lived and returned in a JSON body instead of a Set-Cookie header. Carries
// the same claims shape (sub, role, companyId) as the web session so any shared downstream code
// that decodes a token sees an identical shape regardless of client.
function mintAccessToken(user: SessionUser): Promise<string> {
  return encode({
    secret: getAuthSecret(),
    salt: MOBILE_JWT_SALT,
    maxAge: ACCESS_TOKEN_MAX_AGE_SECONDS,
    token: {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      companyId: user.companyId,
    },
  });
}

// Auth.js has no refresh-token concept for either transport (single stateless JWT, invalidated
// only by expiry or secret rotation) — this is the one genuinely new piece of persistence a
// mobile client needs. Opaque random string; only its sha256 is ever stored (same
// never-store-the-secret pattern as User.passwordResetTokenHash / ApiKey.keyHash).
async function mintRefreshToken(userId: string): Promise<string> {
  const rawToken = randomBytes(REFRESH_TOKEN_BYTES).toString("hex");
  await prisma.mobileRefreshToken.create({
    data: {
      userId,
      tokenHash: hashRefreshToken(rawToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    },
  });
  return rawToken;
}

// Issues a brand-new access+refresh pair for a just-authenticated user (mobile login).
export async function issueMobileSession(user: User): Promise<MobileAuthResult> {
  const [accessToken, refreshToken] = await Promise.all([mintAccessToken(user), mintRefreshToken(user.id)]);
  return { accessToken, refreshToken, user: toPublicUser(user) };
}

// Rotates a refresh token: validates it, revokes it, and issues a new access+refresh pair in one
// transaction — issuing a new refresh token on every use (rather than reusing the same one)
// limits replay if a refresh token leaks, since a stolen-then-used token becomes invalid for
// both parties simultaneously, making reuse detectable. Returns null for a missing, already-
// revoked, or expired token so the route can respond with a generic 401 without distinguishing
// why (the mobile app is expected to force a logout on that response).
export async function rotateMobileSession(rawRefreshToken: string): Promise<MobileRefreshResult | null> {
  const tokenHash = hashRefreshToken(rawRefreshToken);

  const rotated = await prisma.$transaction(async (tx) => {
    const existing = await tx.mobileRefreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!existing || existing.revokedAt || existing.expiresAt <= new Date()) {
      return null;
    }

    await tx.mobileRefreshToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    const newRawToken = randomBytes(REFRESH_TOKEN_BYTES).toString("hex");
    await tx.mobileRefreshToken.create({
      data: {
        userId: existing.userId,
        tokenHash: hashRefreshToken(newRawToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });

    return { user: existing.user, refreshToken: newRawToken };
  });

  if (!rotated) return null;

  const accessToken = await mintAccessToken(rotated.user);
  return { accessToken, refreshToken: rotated.refreshToken };
}

// Revokes a mobile session on logout, scoped to the authenticated user so one user's access
// token can never revoke another user's refresh token. When the caller doesn't have a specific
// refresh token to hand (the current mobile client's logout() call sends none), revokes every
// still-active refresh token for that user instead of silently no-oping — "log out" on an
// authenticated session should end all of that session's standing grants, not just the one the
// caller happened to mention.
export async function revokeMobileRefreshToken(userId: string, rawRefreshToken?: string): Promise<void> {
  if (rawRefreshToken) {
    await prisma.mobileRefreshToken.updateMany({
      where: { userId, tokenHash: hashRefreshToken(rawRefreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return;
  }

  await prisma.mobileRefreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
