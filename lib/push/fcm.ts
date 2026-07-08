import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { prisma } from "../prisma";

// Shared by both delivery paths (lib/platform-events/deliver.ts for SUPER_ADMIN,
// lib/tenant-notifications/deliver.ts for tenant ADMIN/USER) — this function has no notion of
// platform vs. tenant at all, it just takes a device and a message. Which devices it gets called
// with is entirely decided by each caller's own query; this file has no isolation
// responsibility and shouldn't grow one.

export interface PushableDevice {
  id: string;
  fcmToken: string;
}

export interface PushMessage {
  title: string;
  body?: string;
}

let cachedApp: App | null | undefined;

// Lazily initializes the Firebase Admin app from a service-account credential passed via env
// vars (FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY) — the standard
// firebase-admin cert() fields, not a JSON file path, since a file isn't a natural fit for most
// hosting providers' env-var-based config (this app already reads Stripe/Twilio/WhatsApp
// credentials the same way). Returns null (not a thrown error) when unconfigured, so callers can
// fall back to a simulated send the same way sendEmailNotification/sendSmsNotification/etc.
// already do elsewhere in this codebase when their own credentials are missing.
function getFirebaseApp(): App | null {
  if (cachedApp !== undefined) return cachedApp;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    cachedApp = null;
    return null;
  }

  try {
    const [existing] = getApps();
    cachedApp = existing ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
    console.log(`[push] Firebase Admin initialized projectId=${projectId} clientEmail=${clientEmail}`);
  } catch (err) {
    console.error("[push] Firebase Admin initialization failed:", err);
    cachedApp = null;
  }
  return cachedApp;
}

export function isFcmConfigured(): boolean {
  return getFirebaseApp() !== null;
}

export type SendPushResult =
  | { ok: true; messageId: string }
  | { ok: false; reason: "not_configured" }
  | { ok: false; reason: "send_failed"; code: string; message: string };

export async function sendPushToDevice(device: PushableDevice, message: PushMessage): Promise<SendPushResult> {
  const app = getFirebaseApp();
  if (!app) {
    console.warn(
      `[push] FIREBASE NOT CONFIGURED — simulated send only. Missing one or more of FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY in this environment. deviceId=${device.id} token=${device.fcmToken} title="${message.title}"`,
    );
    return { ok: false, reason: "not_configured" };
  }

  console.log(`[push] sending FCM message deviceId=${device.id} token=${device.fcmToken} title="${message.title}"`);
  try {
    const response = await getMessaging(app).send({
      token: device.fcmToken,
      notification: { title: message.title, body: message.body },
    });
    console.log(`[push] FCM send succeeded deviceId=${device.id} messageId=${response}`);
    return { ok: true, messageId: response };
  } catch (err) {
    const code = (err as { code?: string }).code ?? "unknown";
    console.error(`[push] FCM send failed deviceId=${device.id} code=${code}:`, err);
    // The token is permanently invalid (uninstalled app, expired registration, etc.) — mirrors
    // broadcastUniversalPush's handling of an expired Web Push endpoint: stop retrying it
    // instead of leaving a dead device active forever.
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
      await prisma.mobileDevice.updateMany({ where: { id: device.id }, data: { isActive: false } });
    }
    return { ok: false, reason: "send_failed", code, message: err instanceof Error ? err.message : String(err) };
  }
}
