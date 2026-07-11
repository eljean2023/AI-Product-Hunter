import { Webhook } from "svix";

export interface ResendWebhookEvent {
  type: string;
  created_at: string;
  data: {
    email_id: string;
    to?: string[];
    subject?: string;
    bounce?: { message?: string };
    [key: string]: unknown;
  };
}

// Fails closed: without RESEND_WEBHOOK_SECRET configured, every event is rejected rather
// than trusted. Resend signs webhooks using the Svix format (svix-id/svix-timestamp/
// svix-signature headers), same shape verifyStripeWebhookEvent uses for Stripe's own
// HMAC scheme — this just delegates to the official svix verifier instead of hand-rolling it.
export function verifyResendWebhookEvent(rawBody: string, headers: Headers): ResendWebhookEvent | null {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[resend-webhook] RESEND_WEBHOOK_SECRET is not configured — rejecting event (fail closed).");
    return null;
  }

  const svixId = headers.get("svix-id");
  const svixTimestamp = headers.get("svix-timestamp");
  const svixSignature = headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    console.error("[resend-webhook] Missing svix-id/svix-timestamp/svix-signature headers.");
    return null;
  }

  try {
    const wh = new Webhook(webhookSecret);
    return wh.verify(rawBody, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as ResendWebhookEvent;
  } catch (err) {
    console.error("[resend-webhook] Signature verification failed:", err);
    return null;
  }
}
