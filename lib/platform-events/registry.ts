import type { PlatformEventType } from "../../generated/prisma/client";
import type { RenderedPlatformEvent } from "./types";

interface PlatformEventDefinition {
  priority: RenderedPlatformEvent["priority"];
  category: RenderedPlatformEvent["category"];
  render: (metadata: Record<string, any>) => { title: string; body?: string };
}

// The single source of truth for platform-event copy + classification. A new event type is one
// new entry here (plus the Prisma enum value) — never a change to an existing call site.
const registry: Record<PlatformEventType, PlatformEventDefinition> = {
  COMPANY_REGISTERED: {
    priority: "INFO",
    category: "BUSINESS",
    render: (m) => ({ title: `New company registered: ${m.companyName}` }),
  },
  USER_REGISTERED: {
    priority: "INFO",
    category: "BUSINESS",
    render: (m) => ({ title: `New user registered: ${m.email}` }),
  },
  TRIAL_STARTED: {
    priority: "INFO",
    category: "BUSINESS",
    render: (m) => ({ title: `New trial started: ${m.companyName}` }),
  },
  TRIAL_CONVERTED_TO_PAID: {
    priority: "SUCCESS",
    category: "BUSINESS",
    render: (m) => ({
      title: `🎉 Trial Converted to Paid`,
      body: `Company: ${m.companyName}\nPlan: ${m.planName}\nMRR: +$${m.mrrDelta}/month`,
    }),
  },
  TRIAL_EXPIRED: {
    priority: "WARNING",
    category: "BUSINESS",
    render: (m) => ({ title: `Trial expired: ${m.companyName}` }),
  },
  SUBSCRIPTION_PURCHASED: {
    priority: "SUCCESS",
    category: "PAYMENT",
    render: (m) => ({ title: `New ${m.planName} subscription purchased.`, body: m.companyName }),
  },
  SUBSCRIPTION_UPGRADED: {
    priority: "SUCCESS",
    category: "PAYMENT",
    render: (m) => ({
      title: `Subscription upgraded: ${m.companyName}`,
      body: `${m.oldPlanName} → ${m.newPlanName}`,
    }),
  },
  SUBSCRIPTION_DOWNGRADED: {
    priority: "WARNING",
    category: "PAYMENT",
    render: (m) => ({
      title: `Subscription downgraded: ${m.companyName}`,
      body: `${m.oldPlanName} → ${m.newPlanName}`,
    }),
  },
  SUBSCRIPTION_RENEWED: {
    priority: "SUCCESS",
    category: "PAYMENT",
    render: (m) => ({ title: `Subscription renewed: ${m.companyName}`, body: m.planName }),
  },
  PAYMENT_SUCCEEDED: {
    priority: "SUCCESS",
    category: "PAYMENT",
    render: (m) => ({ title: `Payment received: $${m.amount}`, body: m.companyName }),
  },
  PAYMENT_FAILED: {
    priority: "WARNING",
    category: "PAYMENT",
    render: (m) => ({ title: `Payment failed for ${m.companyName}.` }),
  },
  SUBSCRIPTION_CANCELED: {
    priority: "WARNING",
    category: "PAYMENT",
    render: (m) => ({ title: `Subscription canceled: ${m.companyName}` }),
  },
  COMPANY_SUSPENDED: {
    priority: "WARNING",
    category: "SECURITY",
    render: (m) => ({ title: `Company suspended: ${m.companyName}` }),
  },
  COMPANY_REACTIVATED: {
    priority: "INFO",
    category: "SECURITY",
    render: (m) => ({ title: `Company reactivated: ${m.companyName}` }),
  },
  WEBHOOK_FAILED: {
    priority: "ERROR",
    category: "SYSTEM",
    render: (m) => ({ title: `Webhook processing failed: ${m.eventType}`, body: m.eventId }),
  },
  SYSTEM_ERROR: {
    priority: "CRITICAL",
    category: "SYSTEM",
    render: (m) => ({ title: `Critical error: ${m.summary}` }),
  },
};

export function renderPlatformEvent(type: PlatformEventType, metadata: Record<string, unknown>): RenderedPlatformEvent {
  const definition = registry[type];
  const { title, body } = definition.render(metadata);
  return { title, body, priority: definition.priority, category: definition.category };
}
