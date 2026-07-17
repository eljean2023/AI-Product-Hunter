import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import type { RenderedTenantNotification, TenantNotificationInput } from "./types";

export async function writeTenantNotificationRecord(
  event: TenantNotificationInput,
  rendered: RenderedTenantNotification,
): Promise<void> {
  await prisma.tenantNotification.create({
    data: {
      type: event.type,
      companyId: event.companyId,
      userId: event.userId,
      productId: event.productId,
      title: rendered.title,
      body: rendered.body,
      metadata: event.metadata ? (event.metadata as unknown as Prisma.InputJsonValue) : undefined,
    },
  });
}
