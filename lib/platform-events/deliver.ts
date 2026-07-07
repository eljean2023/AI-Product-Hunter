import { UserRole } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import type { PlatformEventInput, RenderedPlatformEvent } from "./types";

// Structurally isolated from tenant notification delivery: no `companyId` filter, no
// UniversalPushSubscription/Notification table read anywhere in this path — there is nothing
// here for a tenant's notification settings to gate.
//
// TODO(mobile-auth): there is no FCM-sending infrastructure yet (no firebase-admin dependency) and
// no device-registration endpoint for mobile clients to populate MobileDevice — see
// docs/BACKEND_REQUIREMENTS.md / docs/PLATFORM_EVENTS.md in the mobile repo. Until that ships this
// will find zero devices; swap the body below for a real FCM send once it exists.
export async function deliverToSuperAdminDevices(
  _event: PlatformEventInput,
  rendered: RenderedPlatformEvent,
): Promise<void> {
  const devices = await prisma.mobileDevice.findMany({
    where: { isActive: true, user: { role: UserRole.SUPER_ADMIN } },
  });

  console.log(`[platform-events] would deliver "${rendered.title}" to ${devices.length} device(s)`);
}
