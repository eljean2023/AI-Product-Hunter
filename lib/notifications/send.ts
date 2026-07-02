import { prisma } from "../prisma";
import { ActivityType, NotificationChannel, NotificationStatus, type Prisma } from "../../generated/prisma/client";

const RESEND_API_URL = "https://api.resend.com/emails";
const RESEND_FROM = process.env.RESEND_FROM_EMAIL ?? "AI Sales Assistant <alerts@aisalesassistant.dev>";

interface DeliveryResult {
  ok: boolean;
  error?: string;
}

// Uses fetch against Resend's HTTP API directly instead of the `resend` SDK — this
// project has no email dependency yet, and the API surface needed here (one POST) isn't
// worth adding one for. Falls back to a console log when no key is configured so local
// dev / demos don't require a real Resend account.
export async function sendEmailNotification(to: string, subject: string, html: string): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[notifications] (simulated email — set RESEND_API_KEY to send for real) to=${to} subject="${subject}"`);
    return { ok: true };
  }

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: RESEND_FROM, to: [to], subject, html }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { ok: false, error: `Resend responded ${response.status}: ${body}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown email delivery error." };
  }
}

export async function sendSlackNotification(webhookUrl: string, text: string): Promise<DeliveryResult> {
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!response.ok) {
      return { ok: false, error: `Slack webhook responded ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown Slack delivery error." };
  }
}

export async function sendWebhookNotification(url: string, payload: Record<string, unknown>): Promise<DeliveryResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return { ok: false, error: `Webhook responded ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown webhook delivery error." };
  }
}

export interface HotLeadInput {
  id: string;
  name: string;
  email: string;
  nicho: string;
  leadScore: number;
  companyId: string | null;
}

// Fires all enabled channels for a lead that just crossed the hot-lead threshold.
// Failures on individual channels are recorded on their Notification row rather than
// thrown, so one broken Slack webhook can't take down email delivery or the lead-create
// response that triggered this.
export async function notifyHotLead(lead: HotLeadInput): Promise<void> {
  if (!lead.companyId) return;

  const [admin, channelConfigs] = await Promise.all([
    prisma.user.findFirst({ where: { companyId: lead.companyId, role: "ADMIN" }, orderBy: { createdAt: "asc" } }),
    prisma.notificationChannelConfig.findMany({ where: { companyId: lead.companyId, isEnabled: true } }),
  ]);

  const subject = `Hot Lead: ${lead.name} scored ${lead.leadScore}`;
  const summary = `${lead.name} (${lead.email}) in ${lead.nicho} just scored ${lead.leadScore}/100 — respond fast.`;
  const html = `<p>${summary}</p>`;

  const deliveries: Promise<void>[] = [];

  if (admin) {
    deliveries.push(deliverAndRecord(lead.companyId, lead.id, NotificationChannel.EMAIL, { to: admin.email, subject }, () =>
      sendEmailNotification(admin.email, subject, html),
    ));
  }

  for (const config of channelConfigs) {
    const url = (config.config as { url?: string } | null)?.url;
    if (!url) continue;

    if (config.channel === NotificationChannel.SLACK) {
      deliveries.push(deliverAndRecord(lead.companyId, lead.id, NotificationChannel.SLACK, { url, text: summary }, () =>
        sendSlackNotification(url, summary),
      ));
    } else if (config.channel === NotificationChannel.WEBHOOK) {
      const payload = { event: "lead.hot", lead };
      deliveries.push(deliverAndRecord(lead.companyId, lead.id, NotificationChannel.WEBHOOK, { url, payload }, () =>
        sendWebhookNotification(url, payload),
      ));
    }
  }

  await Promise.all(deliveries);

  await prisma.activityLog.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      type: ActivityType.NOTIFICATION_SENT,
      message: `Hot lead alert sent for "${lead.name}" (score ${lead.leadScore}).`,
    },
  });
}

async function deliverAndRecord(
  companyId: string,
  leadId: string,
  channel: NotificationChannel,
  payload: Record<string, unknown>,
  send: () => Promise<DeliveryResult>,
): Promise<void> {
  const notification = await prisma.notification.create({
    data: { companyId, leadId, channel, status: NotificationStatus.PENDING, payload: payload as Prisma.InputJsonValue },
  });

  const result = await send();

  await prisma.notification.update({
    where: { id: notification.id },
    data: {
      status: result.ok ? NotificationStatus.SENT : NotificationStatus.FAILED,
      error: result.error ?? null,
      sentAt: result.ok ? new Date() : null,
    },
  });
}
