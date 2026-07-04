import twilio from "twilio";
import { prisma } from "../prisma";
import { ActivityType, NotificationChannel, NotificationStatus, type Prisma } from "../../generated/prisma/client";
import { broadcastUniversalPush } from "./universalPush";
import { getCompanyFeatureFlags } from "../subscriptions/features";

const RESEND_API_URL = "https://api.resend.com/emails";

// FROM_EMAIL is the intended production env var. Until it's configured (Resend domain
// verification pending, etc.), fall back to the administrator's own inbox so outbound
// mail still has a valid, deliverable From address instead of a placeholder domain.
const RESEND_FROM = process.env.FROM_EMAIL ?? "eliacejeanultidev@gmail.com";

// Platform-operator inbox for cross-tenant alerts (hot leads / demo bookings on the
// public marketing site, where there's no real per-tenant admin to notify).
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "eliacejeanultidev@gmail.com";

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
    console.log(
      `[notifications] (simulated email — set RESEND_API_KEY to send for real) to=${to} subject="${subject}"\n${html}`,
    );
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

const WHATSAPP_API_VERSION = "v21.0";

// Uses Meta's WhatsApp Cloud API directly. The sending number's phone_number_id is a
// platform-level setting (WHATSAPP_PHONE_NUMBER_ID), while the per-tenant API token and
// recipient (sales manager) number come from the company's NotificationChannelConfig.
// Falls back to a console log when no phone_number_id is configured, matching the
// simulated-send pattern used by sendEmailNotification for local dev / demos.
export async function sendWhatsAppNotification(apiToken: string, toPhoneNumber: string, text: string): Promise<DeliveryResult> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!phoneNumberId) {
    console.log(
      `[notifications] (simulated WhatsApp — set WHATSAPP_PHONE_NUMBER_ID to send for real) to=${toPhoneNumber} text="${text}"`,
    );
    return { ok: true };
  }

  try {
    const response = await fetch(`https://graph.facebook.com/${WHATSAPP_API_VERSION}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: toPhoneNumber,
        type: "text",
        text: { body: text },
      }),
    });
    if (!response.ok) {
      const body = await response.text();
      return { ok: false, error: `WhatsApp API responded ${response.status}: ${body}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown WhatsApp delivery error." };
  }
}

let twilioClient: ReturnType<typeof twilio> | null = null;

function getTwilioClient(): ReturnType<typeof twilio> | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!accountSid || !authToken) return null;
  if (!twilioClient) twilioClient = twilio(accountSid, authToken);
  return twilioClient;
}

// Uses the official `twilio` REST client. Twilio auth (account SID / auth token / from
// number) is a platform-operator-level credential, not per-tenant like WhatsApp's API
// token — so unlike sendWhatsAppNotification there's no tenant-supplied token argument
// here. Falls back to a console log when Twilio isn't configured, matching the
// simulated-send pattern used elsewhere in this file for local dev / demos.
export async function sendSmsNotification(toPhoneNumber: string, text: string): Promise<DeliveryResult> {
  const client = getTwilioClient();
  const fromNumber = process.env.TWILIO_FROM_NUMBER;

  if (!client || !fromNumber) {
    console.log(
      `[notifications] (simulated SMS — set TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM_NUMBER to send for real) to=${toPhoneNumber} text="${text}"`,
    );
    return { ok: true };
  }

  try {
    await client.messages.create({ to: toPhoneNumber, from: fromNumber, body: text });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown SMS delivery error." };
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

  const [admin, channelConfigs, flags] = await Promise.all([
    prisma.user.findFirst({ where: { companyId: lead.companyId, role: "ADMIN" }, orderBy: { createdAt: "asc" } }),
    prisma.notificationChannelConfig.findMany({ where: { companyId: lead.companyId, isEnabled: true } }),
    getCompanyFeatureFlags(lead.companyId),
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

  let whatsappRecipient: string | null = null;

  for (const config of channelConfigs) {
    if (config.channel === NotificationChannel.SLACK) {
      const url = (config.config as { url?: string } | null)?.url;
      if (!url) continue;
      deliveries.push(deliverAndRecord(lead.companyId, lead.id, NotificationChannel.SLACK, { url, text: summary }, () =>
        sendSlackNotification(url, summary),
      ));
    } else if (config.channel === NotificationChannel.WEBHOOK) {
      const url = (config.config as { url?: string } | null)?.url;
      if (!url) continue;
      const payload = { event: "lead.hot", lead };
      deliveries.push(deliverAndRecord(lead.companyId, lead.id, NotificationChannel.WEBHOOK, { url, payload }, () =>
        sendWebhookNotification(url, payload),
      ));
    } else if (config.channel === NotificationChannel.WHATSAPP) {
      if (!flags.whatsappEnabled) continue;
      const { apiToken, phoneNumber } = (config.config as { apiToken?: string; phoneNumber?: string } | null) ?? {};
      if (!apiToken || !phoneNumber) continue;
      whatsappRecipient = phoneNumber;
      deliveries.push(
        deliverAndRecord(lead.companyId, lead.id, NotificationChannel.WHATSAPP, { phoneNumber, text: summary }, () =>
          sendWhatsAppNotification(apiToken, phoneNumber, summary),
        ),
      );
    } else if (config.channel === NotificationChannel.SMS) {
      if (!flags.smsEnabled) continue;
      const { phoneNumber } = (config.config as { phoneNumber?: string } | null) ?? {};
      if (!phoneNumber) continue;
      deliveries.push(
        deliverAndRecord(lead.companyId, lead.id, NotificationChannel.SMS, { phoneNumber, text: summary }, () =>
          sendSmsNotification(phoneNumber, summary),
        ),
      );
    }
  }

  await Promise.all(deliveries);

  // Universal cross-platform mobile push (iOS + Android via Web Push/VAPID) — fans out
  // independently of the per-tenant channel toggles above, straight to every ACTIVE
  // UniversalPushSubscription registered for this company.
  await broadcastUniversalPush(lead.companyId, {
    title: `Hot Lead: ${lead.name}`,
    body: summary,
    url: `/dashboard/leads/${lead.id}`,
    leadId: lead.id,
  });

  await prisma.activityLog.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      type: ActivityType.NOTIFICATION_SENT,
      message: `Hot lead alert sent for "${lead.name}" (score ${lead.leadScore}).`,
    },
  });

  await prisma.activityLog.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      type: ActivityType.NOTIFICATION_SENT,
      message: `Universal mobile push network triggered. High-priority alert dispatched to iOS and Android devices for "${lead.name}".`,
    },
  });

  if (whatsappRecipient) {
    await prisma.activityLog.create({
      data: {
        companyId: lead.companyId,
        leadId: lead.id,
        type: ActivityType.NOTIFICATION_SENT,
        message: `WhatsApp hot lead alert pushed to sales team manager for "${lead.name}".`,
        metadata: { phoneNumber: whatsappRecipient } as Prisma.InputJsonValue,
      },
    });
  }
}

export interface DemoBookingInput {
  id: string;
  name: string;
  email: string;
  nicho: string;
  companyName: string | null;
  scheduledDate: Date;
  companyId: string | null;
}

// Fires when a public intake submission scores high enough to auto-schedule an
// appointment (status CITA_AGENDADA). Distinct from notifyHotLead: a booked demo is
// notable even at a score below the hot-lead threshold, and the operator needs to know
// a specific time slot was promised to a prospect.
export async function notifyDemoBooked(lead: DemoBookingInput): Promise<void> {
  const formattedDate = lead.scheduledDate.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  const subject = `Demo booked: ${lead.name}`;
  const summary = `${lead.name} (${lead.email})${lead.companyName ? ` from ${lead.companyName}` : ""} booked a demo for ${formattedDate}.`;
  const html = `<p>${summary}</p>`;

  const result = await sendEmailNotification(ADMIN_EMAIL, subject, html);

  if (!lead.companyId) return;

  await prisma.notification.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      channel: NotificationChannel.EMAIL,
      status: result.ok ? NotificationStatus.SENT : NotificationStatus.FAILED,
      payload: { to: ADMIN_EMAIL, subject } as Prisma.InputJsonValue,
      error: result.error ?? null,
      sentAt: result.ok ? new Date() : null,
    },
  });

  await prisma.activityLog.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      type: ActivityType.NOTIFICATION_SENT,
      message: `Demo booking alert sent for "${lead.name}" (${formattedDate}).`,
    },
  });
}

// Password reset is account-security-critical and not tied to a lead/notification-channel
// config, so it bypasses the per-tenant Notification bookkeeping used above and just
// delivers directly. Caller is responsible for not leaking delivery failures to the
// requester (to avoid user-enumeration via error responses).
export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<DeliveryResult> {
  const subject = "Reset your password";
  const html = `
    <p>We received a request to reset your AI Sales Assistant password.</p>
    <p><a href="${resetUrl}">Click here to choose a new password</a>. This link expires in 1 hour.</p>
    <p>If you didn't request this, you can safely ignore this email.</p>
  `;
  return sendEmailNotification(to, subject, html);
}

// Fires once, right after registration succeeds. Not account-security-critical like the
// reset email, so a delivery failure is logged by the caller but never blocks or rolls
// back the registration itself.
export async function sendWelcomeEmail(to: string, name: string): Promise<DeliveryResult> {
  const subject = "Welcome to AI Sales Assistant";
  const html = `
    <p>Hi ${name},</p>
    <p>Your AI Sales Assistant workspace is ready to go.</p>
    <p>Log in any time to start tracking leads and appointments.</p>
  `;
  return sendEmailNotification(to, subject, html);
}

// Fires when an admin invites a teammate to their workspace (Settings > Team Members).
// Same fire-and-log pattern as sendWelcomeEmail — a delivery failure is surfaced by the
// caller's return value but never blocks the invite record itself from being created.
export async function sendTeamInviteEmail(to: string, companyName: string, inviterName: string): Promise<DeliveryResult> {
  const subject = `${inviterName} invited you to join ${companyName} on AI Sales Assistant`;
  const html = `
    <p>Hi,</p>
    <p>${inviterName} invited you to join <strong>${companyName}</strong>'s workspace on AI Sales Assistant.</p>
    <p>An administrator will finish setting up your account access.</p>
  `;
  return sendEmailNotification(to, subject, html);
}

export interface ContactSalesInquiryInput {
  name: string;
  email: string;
  companyName?: string;
  message: string;
}

// Public marketing-site "Contact Sales" form. No tenant/lead context exists yet at this
// point, so — like sendWelcomeEmail/sendTeamInviteEmail — this bypasses the per-tenant
// Notification bookkeeping and just delivers straight to the platform-operator inbox.
export async function sendContactSalesInquiryEmail(input: ContactSalesInquiryInput): Promise<DeliveryResult> {
  const subject = `Contact Sales inquiry: ${input.name}`;
  const html = `
    <p>New "Contact Sales" inquiry from the public marketing site.</p>
    <p><strong>Name:</strong> ${input.name}</p>
    <p><strong>Email:</strong> ${input.email}</p>
    ${input.companyName ? `<p><strong>Company:</strong> ${input.companyName}</p>` : ""}
    <p><strong>Message:</strong> ${input.message}</p>
  `;
  return sendEmailNotification(ADMIN_EMAIL, subject, html);
}

export interface BookDemoRequestInput {
  name: string;
  email: string;
  companyName?: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
}

// Public marketing-site "Book a Demo" form (the Watch Demo player's final scene, plus any
// other Book a Demo entry point). Same fire-and-log-free pattern as sendContactSalesInquiryEmail
// above — this is a scheduling *request*, not an auto-scheduled appointment like
// notifyDemoBooked, so it has no lead/companyId to attach Notification bookkeeping to.
export async function sendBookDemoRequestEmail(input: BookDemoRequestInput): Promise<DeliveryResult> {
  const subject = `Demo request: ${input.name}`;
  const html = `
    <p>New "Book a Demo" request from the public marketing site.</p>
    <p><strong>Name:</strong> ${input.name}</p>
    <p><strong>Email:</strong> ${input.email}</p>
    ${input.companyName ? `<p><strong>Company:</strong> ${input.companyName}</p>` : ""}
    <p><strong>Phone:</strong> ${input.phone}</p>
    <p><strong>Preferred date/time:</strong> ${input.preferredDate} at ${input.preferredTime}</p>
    ${input.message ? `<p><strong>Message:</strong> ${input.message}</p>` : ""}
  `;
  return sendEmailNotification(ADMIN_EMAIL, subject, html);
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
