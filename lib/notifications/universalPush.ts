import webpush from "web-push";
import { prisma } from "../prisma";
import { PushSubscriptionStatus } from "../../generated/prisma/client";

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? "mailto:admin@example.com";

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

export interface UniversalPushPayload {
  title: string;
  body: string;
  url?: string;
  productId?: string;
}

interface PushDeliveryResult {
  ok: boolean;
  // Set when the push service reports the endpoint as gone (404/410) — the
  // subscription should be marked DISABLED instead of retried.
  expired?: boolean;
  error?: string;
}

interface StoredSubscription {
  id: string;
  endpoint: string;
  authKey: string;
  p256dhKey: string;
  platformType: string;
}

// One standard Web Push (VAPID) send reaches iOS and Android identically — the browser
// and OS route it to APNs or FCM under the hood, so no platform-specific branching is
// needed here beyond what's already recorded on the subscription for bookkeeping.
async function deliverToSubscription(
  subscription: StoredSubscription,
  payload: UniversalPushPayload,
): Promise<PushDeliveryResult> {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.log(
      `[universalPush] (simulated ${subscription.platformType} push — set VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY to send for real) endpoint=${subscription.endpoint} title="${payload.title}"`,
    );
    return { ok: true };
  }

  try {
    await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: { auth: subscription.authKey, p256dh: subscription.p256dhKey },
      },
      JSON.stringify(payload),
    );
    return { ok: true };
  } catch (err) {
    const statusCode = (err as { statusCode?: number }).statusCode;
    return {
      ok: false,
      expired: statusCode === 404 || statusCode === 410,
      error: err instanceof Error ? err.message : "Unknown push delivery error.",
    };
  }
}

// Fans one alert out to every ACTIVE subscription for a company (iOS + Android
// simultaneously) — this is the broker `notifyHighOpportunityProduct` calls once a product
// crosses the strong-opportunity threshold. Subscriptions whose endpoint the push service
// reports as gone are flipped to DISABLED so future broadcasts stop retrying them.
export async function broadcastUniversalPush(companyId: string, payload: UniversalPushPayload): Promise<void> {
  const subscriptions = await prisma.universalPushSubscription.findMany({
    where: { companyId, status: PushSubscriptionStatus.ACTIVE },
  });

  if (subscriptions.length === 0) return;

  const results = await Promise.all(
    subscriptions.map(async (subscription) => ({
      subscription,
      result: await deliverToSubscription(subscription, payload),
    })),
  );

  const expiredIds = results.filter(({ result }) => result.expired).map(({ subscription }) => subscription.id);
  if (expiredIds.length > 0) {
    await prisma.universalPushSubscription.updateMany({
      where: { id: { in: expiredIds } },
      data: { status: PushSubscriptionStatus.DISABLED },
    });
  }
}
