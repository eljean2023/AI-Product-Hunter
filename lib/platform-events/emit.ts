import { renderPlatformEvent } from "./registry";
import { writePlatformEventRecord } from "./record";
import { deliverToSuperAdminDevices } from "./deliver";
import type { PlatformEventInput } from "./types";

export type { PlatformEventInput } from "./types";

// Must be called after the triggering business transaction has committed — never from inside a
// prisma.$transaction(async (tx) => ...) callback — so a business change that later rolls back can
// never have already recorded or pushed a platform event for it.
//
// Promise.allSettled (not Promise.all): a delivery failure here must never throw back into the
// caller. Same resilience posture as the existing sendWelcomeEmail handling.
export async function emitPlatformEvent(event: PlatformEventInput): Promise<void> {
  const rendered = renderPlatformEvent(event.type, event.metadata ?? {});

  const results = await Promise.allSettled([
    writePlatformEventRecord(event, rendered),
    deliverToSuperAdminDevices(event, rendered),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[platform-events] handler failed:", result.reason);
    }
  }
}
