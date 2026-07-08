import { prisma } from "./prisma";
import { UserRole } from "../generated/prisma/client";
import type { MobileSession } from "./auth/mobile-session";

// Read/update glue for the mobile notification endpoints — not a new notification system, just
// a role-based router over the two that already exist. A SUPER_ADMIN's notifications always come
// from PlatformEvent; everyone else's always come from TenantNotification, scoped to their own
// company. The two tables are never combined into one query, so there's no path here that could
// accidentally leak a PlatformEvent row into a tenant's response or vice versa.

export interface MobileNotificationSummary {
  id: string;
  source: "platform" | "tenant";
  type: string;
  title: string;
  body: string | null;
  createdAt: Date;
  readAt: Date | null;
}

const LIST_LIMIT = 50;

export async function listMobileNotifications(session: MobileSession): Promise<MobileNotificationSummary[]> {
  if (session.role === UserRole.SUPER_ADMIN) {
    const events = await prisma.platformEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: LIST_LIMIT,
    });
    return events.map((event) => ({
      id: event.id,
      source: "platform" as const,
      type: event.type,
      title: event.title,
      body: event.body,
      createdAt: event.createdAt,
      readAt: null,
    }));
  }

  const notifications = await prisma.tenantNotification.findMany({
    where: {
      companyId: session.companyId,
      OR: [{ userId: null }, { userId: session.userId }],
    },
    orderBy: { createdAt: "desc" },
    take: LIST_LIMIT,
  });
  return notifications.map((notification) => ({
    id: notification.id,
    source: "tenant" as const,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    createdAt: notification.createdAt,
    readAt: notification.readAt,
  }));
}

export async function getMobileNotification(
  session: MobileSession,
  id: string,
): Promise<MobileNotificationSummary | null> {
  if (session.role === UserRole.SUPER_ADMIN) {
    const event = await prisma.platformEvent.findUnique({ where: { id } });
    if (!event) return null;
    return {
      id: event.id,
      source: "platform",
      type: event.type,
      title: event.title,
      body: event.body,
      createdAt: event.createdAt,
      readAt: null,
    };
  }

  const notification = await prisma.tenantNotification.findFirst({
    where: { id, companyId: session.companyId, OR: [{ userId: null }, { userId: session.userId }] },
  });
  if (!notification) return null;
  return {
    id: notification.id,
    source: "tenant",
    type: notification.type,
    title: notification.title,
    body: notification.body,
    createdAt: notification.createdAt,
    readAt: notification.readAt,
  };
}

// PlatformEvent has no readAt column (unchanged, per the "don't modify PlatformEvent"
// constraint) — marking read only ever applies to a TenantNotification. A SUPER_ADMIN calling
// this always gets "nothing to update": there is no read state for that role's notifications by
// design, not by omission.
export async function markMobileNotificationRead(session: MobileSession, id: string): Promise<boolean> {
  if (session.role === UserRole.SUPER_ADMIN) return false;

  const result = await prisma.tenantNotification.updateMany({
    where: { id, companyId: session.companyId, OR: [{ userId: null }, { userId: session.userId }] },
    data: { readAt: new Date() },
  });
  return result.count > 0;
}
