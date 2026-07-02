"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { NotificationChannel } from "../../../generated/prisma/client";

export interface NotificationSettingsState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_NOTIFICATION_SETTINGS_STATE: NotificationSettingsState = { status: "idle" };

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
  const session = await requireAdmin();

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
