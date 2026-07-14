"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { generateApiKey } from "../../../lib/auth/api-key";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { NotificationChannel } from "../../../generated/prisma/client";
import type { NotificationSettingsState } from "./notification-settings-state";
import type { ApiKeySettingsState } from "./api-key-settings-state";

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export async function updateNotificationSettingsAction(
  _prevState: NotificationSettingsState,
  formData: FormData,
): Promise<NotificationSettingsState> {
  const session = await requireAdminAction();

  const slackEnabled = formData.get("slackEnabled") === "on";
  const slackUrl = String(formData.get("slackUrl") ?? "").trim();
  const webhookEnabled = formData.get("webhookEnabled") === "on";
  const webhookUrl = String(formData.get("webhookUrl") ?? "").trim();

  if (slackEnabled && !isValidUrl(slackUrl)) {
    return { status: "error", errorMessage: "Enter a valid Slack webhook URL." };
  }
  if (webhookEnabled && !isValidUrl(webhookUrl)) {
    return { status: "error", errorMessage: "Enter a valid webhook URL." };
  }

  const companyId = session.user.companyId;

  await prisma.$transaction([
    prisma.notificationChannelConfig.upsert({
      where: { companyId_channel: { companyId, channel: NotificationChannel.SLACK } },
      update: { isEnabled: slackEnabled, config: { url: slackUrl } },
      create: { companyId, channel: NotificationChannel.SLACK, isEnabled: slackEnabled, config: { url: slackUrl } },
    }),
    prisma.notificationChannelConfig.upsert({
      where: { companyId_channel: { companyId, channel: NotificationChannel.WEBHOOK } },
      update: { isEnabled: webhookEnabled, config: { url: webhookUrl } },
      create: { companyId, channel: NotificationChannel.WEBHOOK, isEnabled: webhookEnabled, config: { url: webhookUrl } },
    }),
  ]);

  revalidatePath("/dashboard/settings");
  return { status: "success" };
}

export async function createApiKeyAction(
  _prevState: ApiKeySettingsState,
  formData: FormData,
): Promise<ApiKeySettingsState> {
  const session = await requireAdminAction();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    return { status: "error", errorMessage: "Enter a name for this key." };
  }

  const flags = await getCompanyFeatureFlags(session.user.companyId);
  if (!flags.apiEnabled) {
    return { status: "error", errorMessage: "API access is not included in your current plan. Upgrade to enable API keys." };
  }

  const { rawKey, keyHash, keyPrefix } = generateApiKey();
  await prisma.apiKey.create({
    data: { companyId: session.user.companyId, name, keyHash, keyPrefix },
  });

  revalidatePath("/dashboard/settings");
  return { status: "success", newKey: { rawKey, name } };
}

export async function revokeApiKeyAction(formData: FormData): Promise<void> {
  const session = await requireAdminAction();
  const keyId = String(formData.get("keyId") ?? "");
  if (!keyId) return;

  // Scoped to the admin's own company so a guessed/leaked key id from another tenant
  // can't be revoked cross-tenant.
  await prisma.apiKey.updateMany({
    where: { id: keyId, companyId: session.user.companyId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  revalidatePath("/dashboard/settings");
}
