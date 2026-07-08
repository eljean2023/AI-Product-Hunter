import { getCompanyFeatureFlags } from "../subscriptions/features";
import { renderTenantNotification } from "./registry";
import { writeTenantNotificationRecord } from "./record";
import { deliverToCompanyDevices } from "./deliver";
import type { TenantNotificationInput } from "./types";

export type { TenantNotificationInput } from "./types";

// Must be called after the triggering business transaction has committed — never from inside a
// prisma.$transaction(async (tx) => ...) callback — same rule as emitPlatformEvent, for the same
// reason: a business change that later rolls back must never have already recorded or pushed a
// notification for it.
//
// Gates on the company's `notifications` feature flag (lib/subscriptions/features.ts) — a
// lapsed/FREE-tier company past its trial gets no TenantNotification row and no push, consistent
// with how every other plan-gated feature in this app behaves. (Note: the older, channel-based
// notifyHotLead()/notifyDemoBooked() email/Slack/webhook sends do not check this flag; that's a
// pre-existing inconsistency this task doesn't change.)
//
// Promise.allSettled (not Promise.all): a delivery failure here must never throw back into the
// caller — same resilience posture as emitPlatformEvent.
export async function emitTenantNotification(event: TenantNotificationInput): Promise<void> {
  const flags = await getCompanyFeatureFlags(event.companyId);
  if (!flags.notifications) return;

  const rendered = renderTenantNotification(event.type, event.metadata ?? {});

  const results = await Promise.allSettled([
    writeTenantNotificationRecord(event, rendered),
    deliverToCompanyDevices(event, rendered),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[tenant-notifications] handler failed:", result.reason);
    }
  }
}
