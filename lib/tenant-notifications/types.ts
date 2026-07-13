import type { TenantNotificationType } from "../../generated/prisma/client";

export interface TenantNotificationInput {
  type: TenantNotificationType;
  companyId: string;
  // Left undefined for a company-wide broadcast (every active user in the company). Set to
  // target one specific user instead — e.g. LEAD_ASSIGNED (the newly-assigned member only) and
  // FOLLOWUP_DUE (the lead's assignee only), see app/dashboard/leads/[id]/actions.ts and
  // app/api/cron/followup-reminders.
  userId?: string;
  leadId?: string;
  metadata?: Record<string, unknown>;
}

export interface RenderedTenantNotification {
  title: string;
  body?: string;
}
