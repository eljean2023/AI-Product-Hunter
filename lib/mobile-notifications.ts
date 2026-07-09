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
  companyId: string | null;
  metadata: unknown;
}

// Notification Center shows the last 30 days; LIST_LIMIT below that point is only a defensive
// ceiling against pathological volume, not the intended truncation boundary.
const RETENTION_DAYS = 30;
const LIST_LIMIT = 1000;

function thirtyDaysAgo(): Date {
  return new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

async function dismissedIds(userId: string, source: "platform" | "tenant"): Promise<string[]> {
  const rows = await prisma.notificationDismissal.findMany({
    where: { userId, source },
    select: { notificationId: true },
  });
  return rows.map((row) => row.notificationId);
}

export async function listMobileNotifications(session: MobileSession): Promise<MobileNotificationSummary[]> {
  if (session.role === UserRole.SUPER_ADMIN) {
    const hidden = await dismissedIds(session.userId, "platform");
    const events = await prisma.platformEvent.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo() },
        id: { notIn: hidden },
      },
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
      companyId: event.companyId,
      metadata: event.metadata,
    }));
  }

  const hidden = await dismissedIds(session.userId, "tenant");
  const notifications = await prisma.tenantNotification.findMany({
    where: {
      companyId: session.companyId,
      OR: [{ userId: null }, { userId: session.userId }],
      createdAt: { gte: thirtyDaysAgo() },
      id: { notIn: hidden },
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
    companyId: notification.companyId,
    metadata: notification.metadata,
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
      companyId: event.companyId,
      metadata: event.metadata,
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
    companyId: notification.companyId,
    metadata: notification.metadata,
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

// "Delete" never touches PlatformEvent/TenantNotification rows themselves — both can be shared
// across multiple viewers, so removing or flagging the row would hide it for everyone, not just
// the caller. Instead this records a per-user NotificationDismissal marker and the list query
// above excludes anything the caller has dismissed. Confirms visibility first so a user can't
// create a dismissal row for a notification outside their own scope.
export async function deleteMobileNotification(session: MobileSession, id: string): Promise<boolean> {
  const notification = await getMobileNotification(session, id);
  if (!notification) return false;

  await prisma.notificationDismissal.upsert({
    where: { userId_source_notificationId: { userId: session.userId, source: notification.source, notificationId: id } },
    create: { userId: session.userId, source: notification.source, notificationId: id },
    update: {},
  });
  return true;
}

export async function deleteAllMobileNotifications(session: MobileSession): Promise<void> {
  const visible = await listMobileNotifications(session);
  if (visible.length === 0) return;

  await prisma.notificationDismissal.createMany({
    data: visible.map((notification) => ({
      userId: session.userId,
      source: notification.source,
      notificationId: notification.id,
    })),
    skipDuplicates: true,
  });
}
