import twilio from "twilio";
import { prisma } from "../prisma";
import { ActivityType, NotificationChannel, NotificationStatus, type Prisma } from "../../generated/prisma/client";
import { broadcastUniversalPush } from "./universalPush";
import { getCompanyFeatureFlags } from "../subscriptions/features";
import { emitTenantNotification } from "../tenant-notifications/emit";
import { wrapEmailBody, escapeHtml } from "../email/signature";
import { formatInTimeZone } from "../datetime/timezone";

const RESEND_API_URL = "https://api.resend.com/emails";

// FROM_EMAIL is the intended production env var. Until it's configured (Resend domain
// verification pending, etc.), fall back to the administrator's own inbox so outbound
// mail still has a valid, deliverable From address instead of a placeholder domain.
const RESEND_FROM = process.env.FROM_EMAIL ?? "eliacejeanultidev@gmail.com";

// Platform-operator inbox for cross-tenant alerts (hot leads / demo bookings on the
// public marketing site, where there's no real per-tenant admin to notify).
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "eliacejeanultidev@gmail.com";

// Destination inbox for the dashboard's "Contact Support" form
// (app/dashboard/_components/contact-support-modal.tsx). Deliberately has NO hardcoded
// fallback address here (unlike ADMIN_EMAIL above) — the whole point of this env var is that
// the underlying address (currently a temporary Gmail inbox, later support@softunitedai.com)
// never appears in source. If unset, sendSupportRequestNotification falls back to ADMIN_EMAIL
// at send time instead, so the feature degrades gracefully rather than hardcoding a second
// address here.
export const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL;

interface DeliveryResult {
  ok: boolean;
  error?: string;
}

// Resend's send response includes the message id we later need to correlate webhook events
// (email.delivered/opened/clicked/bounced) back to the originating EmailLog row.
interface EmailDeliveryResult extends DeliveryResult {
  id?: string;
}

// Uses fetch against Resend's HTTP API directly instead of the `resend` SDK — this
// project has no email dependency yet, and the API surface needed here (one POST) isn't
// worth adding one for. Falls back to a console log when no key is configured so local
// dev / demos don't require a real Resend account.
export async function sendEmailNotification(
  to: string,
  subject: string,
  html: string,
  replyTo?: string,
): Promise<EmailDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(
      `[notifications] (simulated email — set RESEND_API_KEY to send for real) to=${to}${replyTo ? ` replyTo=${replyTo}` : ""} subject="${subject}"\n${html}`,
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
      body: JSON.stringify({ from: RESEND_FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { ok: false, error: `Resend responded ${response.status}: ${body}` };
    }
    const body: { id?: string } = await response.json();
    return { ok: true, id: body.id };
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

// Platform-level gate: is there a real WhatsApp/Twilio account behind this deployment at
// all? Distinct from the per-tenant plan flags in lib/subscriptions/features.ts (which
// answer "is this tenant's plan allowed to use the channel") and from the runtime
// fallback below (which lets a stray isEnabled=true config simulate a send instead of
// crashing). This one answers "would enabling the channel do anything real" and is used
// by the Settings UI/action to stop tenants from enabling a channel that could only ever
// simulate sends.
export function isWhatsAppPlatformConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID);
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

// Same platform-level gate as isWhatsAppPlatformConfigured, for the Twilio/SMS channel.
export function isSmsPlatformConfigured(): boolean {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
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
    // DEMO accounts are a company's owner for the length of its trial (see registerAction) and
    // are only promoted to ADMIN on first paid subscription (see stripe/webhookHandlers.ts) — so
    // this alert has to reach them too, or every trial company's hot-lead emails go silently
    // unsent for the entire trial. SUPER_ADMIN is intentionally excluded, unchanged from before.
    prisma.user.findFirst({ where: { companyId: lead.companyId, role: { in: ["ADMIN", "DEMO"] } }, orderBy: { createdAt: "asc" } }),
    prisma.notificationChannelConfig.findMany({ where: { companyId: lead.companyId, isEnabled: true } }),
    getCompanyFeatureFlags(lead.companyId),
  ]);

  const subject = `Hot Lead: ${lead.name} scored ${lead.leadScore}`;
  // Kept raw for the plain-text channels below (Slack/WhatsApp/SMS/webhook) — only the HTML
  // email body needs an escaped copy, since that's the one place this can be interpreted as
  // markup instead of displayed as text. lead.name/email/nicho are attacker-controlled: the
  // public, unauthenticated lead-intake API is exactly how this function gets called.
  const summary = `${lead.name} (${lead.email}) in ${lead.nicho} just scored ${lead.leadScore}/100 — respond fast.`;
  const emailSummary = `${escapeHtml(lead.name)} (${escapeHtml(lead.email)}) in ${escapeHtml(lead.nicho)} just scored ${lead.leadScore}/100 — respond fast.`;
  const html = wrapEmailBody(`<p>${emailSummary}</p>`);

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

  // Tenant in-app/mobile-push notification (TenantNotification + MobileDevice) — independent of
  // the per-tenant channel toggles and the UniversalPushSubscription broadcast above; gated on
  // the company's `notifications` feature flag inside emitTenantNotification itself.
  await emitTenantNotification({
    type: "LEAD_HOT",
    companyId: lead.companyId,
    leadId: lead.id,
    metadata: { leadName: lead.name, leadScore: lead.leadScore },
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
  const company = lead.companyId
    ? await prisma.company.findUnique({ where: { id: lead.companyId }, select: { timezone: true } })
    : null;
  // Formats in the lead's own company's timezone (not the server's, not the platform
  // operator's) — this is the same instant that'll show up in that company's Lead Timeline,
  // so the admin-alert email and the in-app view always agree.
  const formattedDate = formatInTimeZone(lead.scheduledDate, company?.timezone ?? "UTC", "en", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const subject = `Demo booked: ${lead.name}`;
  // lead.name/email/companyName are attacker-controlled — reachable via the public,
  // unauthenticated lead-intake API — so they're escaped before landing in the HTML body.
  const safeCompanyName = lead.companyName ? ` from ${escapeHtml(lead.companyName)}` : "";
  const summary = `${escapeHtml(lead.name)} (${escapeHtml(lead.email)})${safeCompanyName} booked a demo for ${formattedDate}.`;
  const html = wrapEmailBody(`<p>${summary}</p>`);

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

  await emitTenantNotification({
    type: "APPOINTMENT_SCHEDULED",
    companyId: lead.companyId,
    leadId: lead.id,
    metadata: { leadName: lead.name, scheduledDate: formattedDate },
  });
}

export interface FollowUpDueInput {
  id: string;
  name: string;
  nextAction: string | null;
  followUpAt: Date;
  companyId: string;
  assignedTo: { id: string; name: string; email: string };
  companyTimezone: string;
}

// Fires from the follow-up reminder cron (app/api/cron/followup-reminders) for a lead whose
// follow-up time has passed — emails ONLY the assigned member (never company-wide/admin; admins
// already get company-wide visibility via the dashboard's "Today's Follow-ups" widget, see
// getTodaysFollowUps). Caller guarantees exactly-once delivery per scheduled event via
// Lead.followUpReminderSentAt — this function just sends and logs, it never touches that field.
export async function notifyFollowUpDue(lead: FollowUpDueInput): Promise<void> {
  // Same instant, same company timezone as the Lead Timeline and the dashboard widget already
  // show for this lead — the whole point of this function existing is that the email can never
  // disagree with what's on screen.
  const formattedDate = formatInTimeZone(lead.followUpAt, lead.companyTimezone, "en", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const subject = `Follow-up due: ${lead.name}`;
  const actionText = lead.nextAction ? ` (${escapeHtml(lead.nextAction)})` : "";
  const summary = `Your follow-up${actionText} with ${escapeHtml(lead.name)} was due ${formattedDate}.`;
  const html = wrapEmailBody(`<p>Hi ${escapeHtml(lead.assignedTo.name)},</p><p>${summary}</p>`);

  const result = await sendEmailNotification(lead.assignedTo.email, subject, html);

  await prisma.notification.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      channel: NotificationChannel.EMAIL,
      status: result.ok ? NotificationStatus.SENT : NotificationStatus.FAILED,
      payload: { to: lead.assignedTo.email, subject } as Prisma.InputJsonValue,
      error: result.error ?? null,
      sentAt: result.ok ? new Date() : null,
    },
  });

  await prisma.activityLog.create({
    data: {
      companyId: lead.companyId,
      leadId: lead.id,
      userId: lead.assignedTo.id,
      type: ActivityType.NOTIFICATION_SENT,
      message: `Follow-up reminder sent to ${lead.assignedTo.name} for "${lead.name}" (${formattedDate}).`,
    },
  });

  await emitTenantNotification({
    type: "FOLLOWUP_DUE",
    companyId: lead.companyId,
    leadId: lead.id,
    userId: lead.assignedTo.id,
    metadata: { leadName: lead.name, followUpAt: formattedDate },
  });
}

// Password reset is account-security-critical and not tied to a lead/notification-channel
// config, so it bypasses the per-tenant Notification bookkeeping used above and just
// delivers directly. Caller is responsible for not leaking delivery failures to the
// requester (to avoid user-enumeration via error responses).
export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<DeliveryResult> {
  const subject = "Reset your password";
  const html = wrapEmailBody(`
    <p>We received a request to reset your AI Sales Assistant password.</p>
    <p><a href="${resetUrl}">Click here to choose a new password</a>. This link expires in 1 hour.</p>
    <p>If you didn't request this, you can safely ignore this email.</p>
  `);
  return sendEmailNotification(to, subject, html);
}

// Fires once, right after registration succeeds. Not account-security-critical like the
// reset email, so a delivery failure is logged by the caller but never blocks or rolls
// back the registration itself.
export async function sendWelcomeEmail(to: string, name: string): Promise<DeliveryResult> {
  const subject = "Welcome to AI Sales Assistant";
  // name is the registrant's own free-text input from the register form — escape before
  // it lands in the HTML body.
  const html = wrapEmailBody(`
    <p>Hi ${escapeHtml(name)},</p>
    <p>Your AI Sales Assistant workspace is ready to go.</p>
    <p>Log in any time to start tracking leads and appointments.</p>
  `);
  return sendEmailNotification(to, subject, html);
}

// Fires when an admin creates a teammate's account directly (Dashboard > Team) with a
// temporary password. Same fire-and-log pattern as sendWelcomeEmail — a delivery failure is
// surfaced by the caller's return value but never blocks the account from being created; the
// admin already has the temp password on screen (see createTeamMemberAction) and can hand it
// over manually if this email never arrives.
export async function sendWelcomeTeamMemberEmail(
  to: string,
  name: string,
  companyName: string,
  loginUrl: string,
  tempPassword: string,
): Promise<DeliveryResult> {
  const subject = `Your ${companyName} workspace account on AI Sales Assistant is ready`;
  // name/companyName are free-text fields set by the inviting admin — escape before they
  // land in the HTML body. tempPassword is system-generated/typed by the admin, not
  // attacker-controlled HTML, but escape it too for consistency.
  const html = wrapEmailBody(`
    <p>Hi ${escapeHtml(name)},</p>
    <p>An admin created your account on <strong>${escapeHtml(companyName)}</strong>'s AI Sales Assistant workspace.</p>
    <p><a href="${loginUrl}">Log in here</a> with the credentials below. You'll be asked to set your own password the first time you sign in.</p>
    <p>Email: ${escapeHtml(to)}<br/>Temporary password: ${escapeHtml(tempPassword)}</p>
  `);
  return sendEmailNotification(to, subject, html);
}

// Internal notification for a "Contact Support" submission (see lib/support/actions.ts) —
// goes to SUPPORT_EMAIL (falling back to ADMIN_EMAIL if unset, never a hardcoded second
// address). replyTo is set to the customer's own email so hitting Reply in the support
// inbox — currently a plain Gmail account checked by hand — goes straight back to them
// instead of to RESEND_FROM.
export async function sendSupportRequestNotification(
  fromName: string,
  fromEmail: string,
  companyName: string,
  subject: string,
  message: string,
): Promise<DeliveryResult> {
  const html = wrapEmailBody(`
    <p>New support request from <strong>${escapeHtml(fromName)}</strong> (${escapeHtml(fromEmail)}) at <strong>${escapeHtml(companyName)}</strong>.</p>
    <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
  `);
  return sendEmailNotification(SUPPORT_EMAIL ?? ADMIN_EMAIL, `[Support] ${subject}`, html, fromEmail);
}

// Confirmation sent back to the customer right after they submit a support request — never
// reveals the destination inbox, just confirms receipt.
export async function sendSupportRequestConfirmation(
  toEmail: string,
  toName: string,
  subject: string,
  message: string,
): Promise<DeliveryResult> {
  const html = wrapEmailBody(`
    <p>Hi ${escapeHtml(toName)},</p>
    <p>Your support request has been received successfully. Our team will review it and get back to you as soon as possible.</p>
    <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
    <p><strong>Your message:</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
  `);
  return sendEmailNotification(toEmail, `We received your support request: ${subject}`, html);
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
