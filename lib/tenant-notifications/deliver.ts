import { prisma } from "../prisma";
import { sendPushToDevice } from "../push/fcm";
import type { RenderedTenantNotification, TenantNotificationInput } from "./types";

// Structurally isolated from platform-event delivery: always filtered by companyId, never reads
// role at all — a device only ever receives this if it belongs to the company the event is
// about, full stop. No cross-tenant read is possible here even by mistake, since there is no
// query path in this file that omits the companyId filter.
export async function deliverToCompanyDevices(
  event: TenantNotificationInput,
  rendered: RenderedTenantNotification,
): Promise<void> {
  const devices = await prisma.mobileDevice.findMany({
    where: {
      isActive: true,
      companyId: event.companyId,
      // Company-wide broadcast when userId is omitted (the only mode implemented today); once a
      // caller has a real recipient (e.g. a future "assigned to me" flow), this narrows to their
      // devices only, without any change to the isolation guarantee above.
      ...(event.userId ? { userId: event.userId } : {}),
    },
    select: { id: true, fcmToken: true },
  });

  if (devices.length === 0) return;

  await Promise.allSettled(
    devices.map((device) => sendPushToDevice(device, { title: rendered.title, body: rendered.body })),
  );
}
