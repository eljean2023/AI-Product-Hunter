import { createHash, randomBytes } from "crypto";

const TOKEN_BYTES = 32;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Shared by password reset (lib/auth/password.ts) and team invites (team-actions.ts) — a
// random opaque token handed to the user via email/link, with only its SHA-256 hash stored
// server-side so a leaked DB row can't be replayed as a valid token.
export function generateToken(ttlMs: number): { token: string; tokenHash: string; expiresAt: Date } {
  const token = randomBytes(TOKEN_BYTES).toString("hex");
  return { token, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + ttlMs) };
}
