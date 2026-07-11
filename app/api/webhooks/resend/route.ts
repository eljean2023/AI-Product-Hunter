import { NextRequest, NextResponse } from "next/server";
import { verifyResendWebhookEvent } from "../../../../lib/resend/webhookVerify";
import { dispatchResendWebhookEvent } from "../../../../lib/resend/webhookHandlers";

export async function POST(request: NextRequest) {
  // verify() needs the exact raw request bytes to recompute the HMAC — parsing to JSON
  // first and re-serializing would not verify correctly.
  const rawBody = await request.text();
  const event = verifyResendWebhookEvent(rawBody, request.headers);

  if (!event) {
    console.error("[resend-webhook] Rejecting unverified or malformed event.");
    return NextResponse.json({ error: "Signature verification failed." }, { status: 400 });
  }

  try {
    await dispatchResendWebhookEvent(event);
  } catch (err) {
    console.error(`[resend-webhook] Failed to process ${event.type}:`, err);
    return NextResponse.json({ error: "Internal error processing webhook." }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
