import type { TenantNotificationType } from "../../generated/prisma/client";

export interface TenantNotificationInput {
  type: TenantNotificationType;
  companyId: string;
  // Left undefined for a company-wide broadcast (every active user in the company). Set to
  // target one specific user instead.
  userId?: string;
  productId?: string;
  metadata?: Record<string, unknown>;
}

export interface RenderedTenantNotification {
  title: string;
  body?: string;
}
