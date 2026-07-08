import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { getAuthSecret } from "./secret";
import type { UserRole } from "../../generated/prisma/client";

// Must match the salt lib/auth/mobile-tokens.ts encodes mobile access tokens with, and is
// deliberately the same string Auth.js uses to derive its web session cookie's encryption key
// (see caveat 1 in docs/BACKEND_REQUIREMENTS.md in the mobile repo) — this is what makes a
// mobile access token a real Auth.js session JWT, just delivered over a header instead of a
// cookie, decodable with the one shared AUTH_SECRET.
export const MOBILE_JWT_SALT = "authjs.session-token";

export interface MobileSession {
  userId: string;
  role: UserRole;
  companyId: string;
}

// Verifies a mobile request's `Authorization: Bearer <accessToken>` header. Auth.js's own
// getToken() already falls back to the Authorization header when no session cookie is present
// (@auth/core/jwt.js) — nothing new to build there, just calling it directly instead of through
// the cookie-only auth() wrapper every existing web route uses. Returns null for a missing,
// malformed, expired, or otherwise undecodable token so callers can respond with a generic 401
// without distinguishing why.
export async function getMobileSession(request: NextRequest): Promise<MobileSession | null> {
  const token = await getToken({
    req: request,
    secret: getAuthSecret(),
    salt: MOBILE_JWT_SALT,
  });

  if (!token?.sub || !token.role || !token.companyId) {
    return null;
  }

  return { userId: token.sub, role: token.role, companyId: token.companyId };
}
