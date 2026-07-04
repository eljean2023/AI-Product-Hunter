import { paypalFetch } from "./client";

interface VerifyResponse {
  verification_status: "SUCCESS" | "FAILURE";
}

// Fails closed: without PAYPAL_WEBHOOK_ID configured, every event is rejected rather than
// trusted — there is no safe way to verify a signature without it.
export async function verifyWebhookSignature(headers: Headers, webhookEvent: unknown): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    console.error("[paypal-webhook] PAYPAL_WEBHOOK_ID is not configured — rejecting event (fail closed).");
    return false;
  }

  const transmissionId = headers.get("paypal-transmission-id");
  const transmissionTime = headers.get("paypal-transmission-time");
  const certUrl = headers.get("paypal-cert-url");
  const authAlgo = headers.get("paypal-auth-algo");
  const transmissionSig = headers.get("paypal-transmission-sig");

  if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig) {
    console.error("[paypal-webhook] Missing required PayPal signature headers.");
    return false;
  }

  try {
    const result = await paypalFetch<VerifyResponse>("/v1/notifications/verify-webhook-signature", {
      method: "POST",
      body: JSON.stringify({
        auth_algo: authAlgo,
        cert_url: certUrl,
        transmission_id: transmissionId,
        transmission_sig: transmissionSig,
        transmission_time: transmissionTime,
        webhook_id: webhookId,
        webhook_event: webhookEvent,
      }),
    });
    return result.verification_status === "SUCCESS";
  } catch (err) {
    console.error("[paypal-webhook] Signature verification request failed:", err);
    return false;
  }
}
