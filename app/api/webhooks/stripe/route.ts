import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { Prisma } from "../../../../generated/prisma/client";
import { verifyStripeWebhookEvent } from "../../../../lib/stripe/webhookVerify";
import { dispatchStripeWebhookEvent } from "../../../../lib/stripe/webhookHandlers";
import { emitPlatformEvent } from "../../../../lib/platform-events/emit";
import type { PlatformEventInput } from "../../../../lib/platform-events/types";

export async function POST(request: NextRequest) {
  // constructEvent needs the exact raw request bytes to recompute the HMAC — parsing to
  // JSON first and re-serializing would not verify correctly.
  const rawBody = await request.text();
  const event = verifyStripeWebhookEvent(rawBody, request.headers.get("stripe-signature"));

  if (!event) {
    console.error("[stripe-webhook] Rejecting unverified or malformed event.");
    return NextResponse.json({ error: "Signature verification failed." }, { status: 400 });
  }

  console.log(`[stripe-webhook] Received ${event.type} (${event.id})`);

  // Idempotency fast path — the same event delivered twice (Stripe's normal retry
  // behavior) must never re-run provisioning/payment logic.
  const alreadyProcessed = await prisma.stripeWebhookEvent.findUnique({ where: { eventId: event.id } });
  if (alreadyProcessed) {
    console.log(`[stripe-webhook] Event ${event.id} already processed; skipping.`);
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  let pendingPlatformEvents: PlatformEventInput[] = [];

  try {
    pendingPlatformEvents = await prisma.$transaction(async (tx) => {
      const events = await dispatchStripeWebhookEvent(tx, event);
      // Recording this last, inside the same transaction, means a thrown error above
      // rolls back both the business-logic changes and the idempotency marker together —
      // so a genuine failure gets retried by Stripe instead of being silently swallowed.
      await tx.stripeWebhookEvent.create({
        data: { eventId: event.id, eventType: event.type, payload: event as unknown as Prisma.InputJsonValue },
      });
      return events;
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      console.log(`[stripe-webhook] Event ${event.id} was processed concurrently; skipping.`);
      return NextResponse.json({ ok: true }, { status: 200 });
    }
    console.error(`[stripe-webhook] Failed to process ${event.type} (${event.id}):`, err);
    // Emitted after the failed transaction has fully rolled back — this is a durable record of
    // the failure itself, not a business event, so it has nothing to roll back with.
    await emitPlatformEvent({
      type: "WEBHOOK_FAILED",
      metadata: { eventType: event.type, eventId: event.id },
    });
    return NextResponse.json({ error: "Internal error processing webhook." }, { status: 500 });
  }

  // Emitted only after the transaction above has committed successfully, so a business change
  // that had rolled back can never have already recorded/pushed a platform event for it.
  for (const platformEvent of pendingPlatformEvents) {
    await emitPlatformEvent(platformEvent);
  }

  console.log(`[stripe-webhook] Processed ${event.type} (${event.id}).`);
  return NextResponse.json({ ok: true }, { status: 200 });
}
