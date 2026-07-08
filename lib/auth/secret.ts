// Single place that asserts AUTH_SECRET is actually set, reused by both the mobile access-token
// minting (lib/auth/mobile-tokens.ts) and mobile bearer-token verification
// (lib/auth/mobile-session.ts) — both need the exact same secret NextAuth itself uses so a token
// minted by one can be decoded by the other.
export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured.");
  }
  return secret;
}
