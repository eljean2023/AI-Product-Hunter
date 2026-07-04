import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { Prisma } from "../../../../generated/prisma/client";
import { verifyWebhookSignature } from "../../../../lib/paypal/webhookVerify";
import { dispatchPayPalWebhookEvent } from "../../../../lib/paypal/webhookHandlers";

interface PayPalWebhookBody {
  id: string;
  event_type: string;
  resource: unknown;
}

export async function POST(request: NextRequest) {
  let body: PayPalWebhookBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body?.id || !body?.event_type) {
    return NextResponse.json({ error: "Missing id or event_type." }, { status: 400 });
  }

  console.log(`[paypal-webhook] Received ${body.event_type} (${body.id})`);

  const verified = await verifyWebhookSignature(request.headers, body);
  if (!verified) {
    console.error(`[paypal-webhook] Rejecting unverified event ${body.id} (${body.event_type}).`);
    return NextResponse.json({ error: "Signature verification failed." }, { status: 400 });
  }

  // Idempotency fast path — the same event delivered twice (PayPal's normal retry
  // behavior) must never re-run provisioning/payment logic.
  const alreadyProcessed = await prisma.payPalWebhookEvent.findUnique({ where: { eventId: body.id } });
  if (alreadyProcessed) {
    console.log(`[paypal-webhook] Event ${body.id} already processed; skipping.`);
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  try {
    await prisma.$transaction(async (tx) => {
      await dispatchPayPalWebhookEvent(tx, body.event_type, body.resource);
      // Recording this last, inside the same transaction, means a thrown error above
      // rolls back both the business-logic changes and the idempotency marker together —
      // so a genuine failure gets retried by PayPal instead of being silently swallowed.
      await tx.payPalWebhookEvent.create({
        data: { eventId: body.id, eventType: body.event_type, payload: body as unknown as Prisma.InputJsonValue },
      });
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      console.log(`[paypal-webhook] Event ${body.id} was processed concurrently; skipping.`);
      return NextResponse.json({ ok: true }, { status: 200 });
    }
    console.error(`[paypal-webhook] Failed to process ${body.event_type} (${body.id}):`, err);
    return NextResponse.json({ error: "Internal error processing webhook." }, { status: 500 });
  }

  console.log(`[paypal-webhook] Processed ${body.event_type} (${body.id}).`);
  return NextResponse.json({ ok: true }, { status: 200 });
}
