import { prisma } from "../prisma";
import { EmailLogStatus, Prisma } from "../../generated/prisma/client";
import type { ResendWebhookEvent } from "./webhookVerify";

// Once a send reaches a given stage it should never visibly regress if a later webhook
// delivery arrives out of order (e.g. a delayed "delivered" event arriving after "opened").
// BOUNCED/FAILED are terminal — nothing here ever moves a row backward out of a failure state.
const STATUS_PRIORITY: Record<EmailLogStatus, number> = {
  PENDING: 0,
  SENT: 1,
  DELIVERED: 2,
  OPENED: 3,
  CLICKED: 4,
  BOUNCED: 5,
  FAILED: 5,
};

type TimestampField = "sentAt" | "deliveredAt" | "openedAt" | "clickedAt" | "bouncedAt";

interface EventMapping {
  status: EmailLogStatus;
  timestampField: TimestampField;
}

// Resend's real webhook event types. There is no "email.failed" event — send failures are
// surfaced synchronously in the API response and already recorded by sendBulkEmail; this map
// only covers what actually arrives asynchronously via webhook.
const EVENT_MAPPING: Record<string, EventMapping> = {
  "email.sent": { status: EmailLogStatus.SENT, timestampField: "sentAt" },
  "email.delivered": { status: EmailLogStatus.DELIVERED, timestampField: "deliveredAt" },
  "email.opened": { status: EmailLogStatus.OPENED, timestampField: "openedAt" },
  "email.clicked": { status: EmailLogStatus.CLICKED, timestampField: "clickedAt" },
  "email.bounced": { status: EmailLogStatus.BOUNCED, timestampField: "bouncedAt" },
};

// Applies a verified Resend webhook event to the EmailLog row it correlates to (matched by
// resendId = data.email_id). No-ops for event types we don't track (e.g. email.complained,
// email.delivery_delayed) and for emails Resend sent that were never logged to EmailLog
// (transactional sends outside sendBulkEmail never write a row, so there's nothing to update).
export async function dispatchResendWebhookEvent(event: ResendWebhookEvent): Promise<void> {
  const mapping = EVENT_MAPPING[event.type];
  if (!mapping) return;

  const emailId = event.data?.email_id;
  if (!emailId) return;

  const log = await prisma.emailLog.findFirst({ where: { resendId: emailId } });
  if (!log) return;

  const data: Prisma.EmailLogUpdateInput = {};

  if (STATUS_PRIORITY[mapping.status] >= STATUS_PRIORITY[log.status]) {
    data.status = mapping.status;
  }
  if (!log[mapping.timestampField]) {
    data[mapping.timestampField] = new Date(event.created_at ?? Date.now());
  }
  if (mapping.status === EmailLogStatus.BOUNCED && event.data.bounce?.message) {
    data.error = event.data.bounce.message;
  }

  if (Object.keys(data).length === 0) return;

  await prisma.emailLog.update({ where: { id: log.id }, data });
}
