import { createHash, randomBytes } from "crypto";
import { prisma } from "../prisma";
import { getCompanyFeatureFlags } from "../subscriptions/features";

const API_KEY_PREFIX = "sk_live_";
const API_KEY_RANDOM_BYTES = 24;
// Prefix shown in the UI so an admin can recognize a key without re-revealing the secret.
const KEY_PREFIX_DISPLAY_LENGTH = API_KEY_PREFIX.length + 8;

export function generateApiKey(): { rawKey: string; keyHash: string; keyPrefix: string } {
  const rawKey = `${API_KEY_PREFIX}${randomBytes(API_KEY_RANDOM_BYTES).toString("hex")}`;
  return {
    rawKey,
    keyHash: hashApiKey(rawKey),
    keyPrefix: rawKey.slice(0, KEY_PREFIX_DISPLAY_LENGTH),
  };
}

export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

// Resolves the tenant a live intake request belongs to from its API key. Returns null for
// a missing, unknown, or revoked key so the caller rejects the request instead of silently
// misattributing a live lead to the wrong company.
export async function resolveCompanyIdFromApiKey(rawKey: string): Promise<string | null> {
  const apiKey = await prisma.apiKey.findUnique({ where: { keyHash: hashApiKey(rawKey) } });
  if (!apiKey || apiKey.revokedAt) return null;

  const flags = await getCompanyFeatureFlags(apiKey.companyId);
  if (!flags.apiEnabled) return null;

  await prisma.apiKey.update({ where: { id: apiKey.id }, data: { lastUsedAt: new Date() } });
  return apiKey.companyId;
}
