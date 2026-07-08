import { UserRole } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import { sendPushToDevice } from "../push/fcm";
import type { PlatformEventInput, RenderedPlatformEvent } from "./types";

// Structurally isolated from tenant notification delivery: no `companyId` filter, no
// UniversalPushSubscription/Notification/TenantNotification table read anywhere in this path —
// there is nothing here for a tenant's notification settings to gate.

export async function deliverToSuperAdminDevices(
  _event: PlatformEventInput,
  rendered: RenderedPlatformEvent,
): Promise<void> {
  const devices = await prisma.mobileDevice.findMany({
    where: { isActive: true, user: { role: UserRole.SUPER_ADMIN } },
    select: { id: true, fcmToken: true },
  });

  if (devices.length === 0) {
    console.log(`[platform-events] "${rendered.title}" — no active Super Admin devices registered`);
    return;
  }

  const results = await Promise.allSettled(
    devices.map((device) => sendPushToDevice(device, { title: rendered.title, body: rendered.body })),
  );
  const failures = results.filter((result) => result.status === "rejected").length;

  console.log(
    `[platform-events] "${rendered.title}" — ${devices.length} active Super Admin device(s) found, ` +
      `${failures} send failure(s) (FCM delivery not yet wired, see TODO(firebase) in lib/push/fcm.ts)`,
  );
}
