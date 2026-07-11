import { prisma } from "../prisma";
import { EmailLogStatus } from "../../generated/prisma/client";
import { sendEmailNotification } from "../notifications/send";

export interface SendBulkEmailInput {
  companyId: string;
  userId: string;
  subject: string;
  recipients: string[];
  html: string;
  templateId?: string;
}

export interface SendBulkEmailResult {
  sent: number;
  failed: number;
}

// Sends one individual email per recipient — never a single email with multiple To/CC/BCC
// addresses, so recipients can never see each other's address. Each send is logged to
// EmailLog individually (PENDING -> SENT/FAILED) so a partial failure stays visible in the
// send history instead of silently dropped, mirroring deliverAndRecord in
// lib/notifications/send.ts. Runs sequentially (not Promise.all) to stay a good citizen of
// Resend's rate limits on a batch that could be dozens/hundreds of recipients.
export async function sendBulkEmail(input: SendBulkEmailInput): Promise<SendBulkEmailResult> {
  let sent = 0;
  let failed = 0;

  for (const recipient of input.recipients) {
    const log = await prisma.emailLog.create({
      data: {
        companyId: input.companyId,
        userId: input.userId,
        templateId: input.templateId,
        recipient,
        subject: input.subject,
        status: EmailLogStatus.PENDING,
      },
    });

    const result = await sendEmailNotification(recipient, input.subject, input.html);

    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: result.ok ? EmailLogStatus.SENT : EmailLogStatus.FAILED,
        error: result.error ?? null,
        sentAt: result.ok ? new Date() : null,
        resendId: result.id ?? null,
      },
    });

    if (result.ok) sent += 1;
    else failed += 1;
  }

  return { sent, failed };
}

export interface EmailUsageToday {
  count: number;
  limit: number | null;
  remaining: number | null;
}

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

// Counts only successfully SENT rows created today toward the plan's daily cap — a delivery
// failure shouldn't cost the tenant part of their quota. `limit` is resolved by the caller
// (plan code vs. active trial) via lib/subscriptions/email-limits.ts.
export async function getEmailUsageToday(companyId: string, limit: number | null): Promise<EmailUsageToday> {
  const count = await prisma.emailLog.count({
    where: { companyId, status: EmailLogStatus.SENT, createdAt: { gte: startOfDay(new Date()) } },
  });
  return { count, limit, remaining: limit === null ? null : Math.max(0, limit - count) };
}
