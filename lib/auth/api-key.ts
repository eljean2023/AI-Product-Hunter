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

export type ApiKeyResolution =
  | { ok: true; companyId: string }
  // Key hash doesn't match any row, or matches a row that's been revoked — the caller should
  // reject with 401, same as an unknown key, since a revoked key must not be distinguishable
  // from a never-issued one.
  | { ok: false; reason: "invalid" }
  // Key is genuine and unrevoked, but the owning workspace's current plan doesn't include API
  // access (downgraded, trial ended, etc). Kept distinct from "invalid" so the caller can return
  // 403 with actionable copy instead of telling an admin their correct key is wrong.
  | { ok: false; reason: "workspace_disabled" };

// Resolves the tenant a live intake request belongs to from its API key. Never returns a
// companyId for a missing, unknown, or revoked key so the caller rejects the request instead of
// silently misattributing a live lead to the wrong company.
export async function resolveCompanyIdFromApiKey(rawKey: string): Promise<ApiKeyResolution> {
  const apiKey = await prisma.apiKey.findUnique({ where: { keyHash: hashApiKey(rawKey) } });
  if (!apiKey || apiKey.revokedAt) return { ok: false, reason: "invalid" };

  const flags = await getCompanyFeatureFlags(apiKey.companyId);
  if (!flags.apiEnabled) return { ok: false, reason: "workspace_disabled" };

  await prisma.apiKey.update({ where: { id: apiKey.id }, data: { lastUsedAt: new Date() } });
  return { ok: true, companyId: apiKey.companyId };
}
