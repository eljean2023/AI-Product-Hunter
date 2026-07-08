import type { TenantNotificationType } from "../../generated/prisma/client";

export interface TenantNotificationInput {
  type: TenantNotificationType;
  companyId: string;
  // Left undefined for a company-wide broadcast (every active user in the company) — the only
  // mode implemented today, since Lead has no assignee field yet to target a specific user's
  // notifications off of. Accepted here (not just company-wide by construction) so a future
  // "assigned to me" call site is a new caller, not a schema/type change.
  userId?: string;
  leadId?: string;
  metadata?: Record<string, unknown>;
}

export interface RenderedTenantNotification {
  title: string;
  body?: string;
}
