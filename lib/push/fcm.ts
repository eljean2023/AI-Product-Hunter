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

  const [existing] = getApps();
  cachedApp = existing ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  return cachedApp;
}

export function isFcmConfigured(): boolean {
  return getFirebaseApp() !== null;
}

export async function sendPushToDevice(device: PushableDevice, message: PushMessage): Promise<void> {
  const app = getFirebaseApp();
  if (!app) {
    console.log(
      `[push] (simulated FCM push — set FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY to send for real) token=${device.fcmToken} title="${message.title}"`,
    );
    return;
  }

  try {
    await getMessaging(app).send({
      token: device.fcmToken,
      notification: { title: message.title, body: message.body },
    });
  } catch (err) {
    const code = (err as { code?: string }).code;
    // The token is permanently invalid (uninstalled app, expired registration, etc.) — mirrors
    // broadcastUniversalPush's handling of an expired Web Push endpoint: stop retrying it
    // instead of leaving a dead device active forever.
    if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
      await prisma.mobileDevice.updateMany({ where: { id: device.id }, data: { isActive: false } });
      return;
    }
    console.error("[push] FCM send failed:", err);
  }
}
