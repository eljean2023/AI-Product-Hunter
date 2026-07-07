import type { PlatformEventCategory, PlatformEventPriority, PlatformEventType } from "../../generated/prisma/client";

export interface PlatformEventInput {
  type: PlatformEventType;
  companyId?: string;
  metadata?: Record<string, unknown>;
}

export interface RenderedPlatformEvent {
  title: string;
  body?: string;
  priority: PlatformEventPriority;
  category: PlatformEventCategory;
}
