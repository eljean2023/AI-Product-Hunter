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
  LEAD_CREATED: {
    render: (m) => ({ title: `New lead: ${m.leadName}`, body: m.nicho ? `Niche: ${m.nicho}` : undefined }),
  },
  LEAD_HOT: {
    render: (m) => ({ title: `Hot lead: ${m.leadName}`, body: `Scored ${m.leadScore}/100 — respond fast.` }),
  },
  LEAD_STATUS_CHANGED: {
    render: (m) => ({ title: `${m.leadName}: status changed`, body: `${m.changedBy} set status to ${m.newStatus}.` }),
  },
  APPOINTMENT_SCHEDULED: {
    render: (m) => ({ title: `Demo booked: ${m.leadName}`, body: m.scheduledDate }),
  },
  LEAD_ASSIGNED: {
    render: (m) => ({ title: `${m.assignedBy} assigned ${m.leadName} to you`, body: m.leadName }),
  },
  FOLLOWUP_DUE: {
    render: (m) => ({ title: `Follow-up due: ${m.leadName}`, body: m.followUpAt }),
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
