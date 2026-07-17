import type { TenantNotificationType } from "../../generated/prisma/client";
import type { RenderedTenantNotification } from "./types";

interface TenantNotificationDefinition {
  render: (metadata: Record<string, any>) => RenderedTenantNotification;
}

// The single source of truth for tenant-notification copy. A new type is one new entry here
// (plus the Prisma enum value) — never a change to an existing call site. Deliberately simpler
// than lib/platform-events/registry.ts (no priority/category dimension): tenant notifications
// don't feed a Super Admin severity triage view, just a per-company activity feed.
const registry: Record<TenantNotificationType, TenantNotificationDefinition> = {
  PRODUCT_CREATED: {
    render: (m) => ({ title: `New product analyzed: ${m.productName}`, body: m.category ? `Category: ${m.category}` : undefined }),
  },
  PRODUCT_HIGH_OPPORTUNITY: {
    render: (m) => ({ title: `High opportunity: ${m.productName}`, body: `Scored ${m.opportunityScore}/100 — worth a closer look.` }),
  },
  PRODUCT_STATUS_CHANGED: {
    render: (m) => ({ title: `${m.productName}: status changed`, body: `${m.changedBy} set status to ${m.newStatus}.` }),
  },
  PRODUCT_REVIEW_DUE: {
    render: (m) => ({ title: `Review due: ${m.productName}`, body: m.reviewAt }),
  },
  TEAM_MEMBER_ADDED: {
    render: (m) => ({ title: `${m.addedBy} added ${m.email} to the team` }),
  },
  TEAM_MEMBER_REMOVED: {
    render: (m) => ({ title: `${m.removedBy} removed ${m.email} from the team` }),
  },
};

export function renderTenantNotification(
  type: TenantNotificationType,
  metadata: Record<string, unknown>,
): RenderedTenantNotification {
  return registry[type].render(metadata);
}
