"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { generateApiKey } from "../../../lib/auth/api-key";
import { getCompanyFeatureFlags } from "../../../lib/subscriptions/features";
import { NotificationChannel } from "../../../generated/prisma/client";
import { isSmsPlatformConfigured, isWhatsAppPlatformConfigured } from "../../../lib/notifications/send";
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

// Loose E.164 check: optional leading "+", 8-15 digits, no leading zero.
function isValidPhoneNumber(value: string): boolean {
  return /^\+?[1-9]\d{7,14}$/.test(value);
}

export async function updateNotificationSettingsAction(
  _prevState: NotificationSettingsState,
  formData: FormData,
): Promise<NotificationSettingsState> {
  const session = await requireAdmin();

  const slackEnabled = formData.get("slackEnabled") === "on";
  const slackUrl = String(formData.get("slackUrl") ?? "").trim();
  const webhookEnabled = formData.get("webhookEnabled") === "on";
  const webhookUrl = String(formData.get("webhookUrl") ?? "").trim();
  const whatsappEnabled = formData.get("whatsappEnabled") === "on";
  const whatsappApiToken = String(formData.get("whatsappApiToken") ?? "").trim();
  const whatsappPhoneNumber = String(formData.get("whatsappPhoneNumber") ?? "").trim();
  const smsEnabled = formData.get("smsEnabled") === "on";
  const smsPhoneNumber = String(formData.get("smsPhoneNumber") ?? "").trim();

  if (slackEnabled && !isValidUrl(slackUrl)) {
    return { status: "error", errorMessage: "Enter a valid Slack webhook URL." };
  }
  if (webhookEnabled && !isValidUrl(webhookUrl)) {
    return { status: "error", errorMessage: "Enter a valid webhook URL." };
  }
  // Platform-level gate, checked before format validation and plan flags: a tenant can't
  // enable a channel that has no real Twilio/WhatsApp account behind this deployment,
  // regardless of what their plan would otherwise allow.
  if (whatsappEnabled && !isWhatsAppPlatformConfigured()) {
    return { status: "error", errorMessage: "WhatsApp notifications are not configured by the platform administrator." };
  }
  if (smsEnabled && !isSmsPlatformConfigured()) {
    return { status: "error", errorMessage: "SMS notifications are not configured by the platform administrator." };
  }
  if (whatsappEnabled && !whatsappApiToken) {
    return { status: "error", errorMessage: "Enter a WhatsApp Business API token." };
  }
  if (whatsappEnabled && !isValidPhoneNumber(whatsappPhoneNumber)) {
    return { status: "error", errorMessage: "Enter a valid manager phone number (e.g. +15552349821)." };
  }
  if (smsEnabled && !isValidPhoneNumber(smsPhoneNumber)) {
    return { status: "error", errorMessage: "Enter a valid recipient phone number (e.g. +15552349821)." };
  }

  const companyId = session.user.companyId;
  const flags = await getCompanyFeatureFlags(companyId);
  if (whatsappEnabled && !flags.whatsappEnabled) {
    return { status: "error", errorMessage: "WhatsApp notifications are not included in your current plan. Upgrade to enable this channel." };
  }
  if (smsEnabled && !flags.smsEnabled) {
    return { status: "error", errorMessage: "SMS notifications are not included in your current plan. Upgrade to enable this channel." };
  }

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
    prisma.notificationChannelConfig.upsert({
      where: { companyId_channel: { companyId, channel: NotificationChannel.WHATSAPP } },
      update: { isEnabled: whatsappEnabled, config: { apiToken: whatsappApiToken, phoneNumber: whatsappPhoneNumber } },
      create: {
        companyId,
        channel: NotificationChannel.WHATSAPP,
        isEnabled: whatsappEnabled,
        config: { apiToken: whatsappApiToken, phoneNumber: whatsappPhoneNumber },
      },
    }),
    prisma.notificationChannelConfig.upsert({
      where: { companyId_channel: { companyId, channel: NotificationChannel.SMS } },
      update: { isEnabled: smsEnabled, config: { phoneNumber: smsPhoneNumber } },
      create: { companyId, channel: NotificationChannel.SMS, isEnabled: smsEnabled, config: { phoneNumber: smsPhoneNumber } },
    }),
  ]);

  revalidatePath("/dashboard/settings");
  return { status: "success" };
}

export async function createApiKeyAction(
  _prevState: ApiKeySettingsState,
  formData: FormData,
): Promise<ApiKeySettingsState> {
  const session = await requireAdmin();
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
  const session = await requireAdmin();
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
