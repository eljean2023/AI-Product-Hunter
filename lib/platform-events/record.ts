import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../prisma";
import type { PlatformEventInput, RenderedPlatformEvent } from "./types";

export async function writePlatformEventRecord(
  event: PlatformEventInput,
  rendered: RenderedPlatformEvent,
): Promise<void> {
  await prisma.platformEvent.create({
    data: {
      type: event.type,
      priority: rendered.priority,
      category: rendered.category,
      title: rendered.title,
      body: rendered.body,
      companyId: event.companyId,
      metadata: event.metadata ? (event.metadata as unknown as Prisma.InputJsonValue) : undefined,
    },
  });
}
