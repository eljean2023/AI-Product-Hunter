import { prisma } from "../prisma";
import { paypalFetch } from "./client";

// PayPal's custom_id has a 127-character limit, so identifiers are packed into a compact
// pipe-delimited string instead of JSON (see lib/paypal/resolveCustomer.ts for the reverse).
export function buildCustomId(params: { userId: string; companyId: string; selectedPlan: string; email: string }): string {
  return `${params.userId}|${params.companyId}|${params.selectedPlan}|${params.email}`;
}

interface CreateSubscriptionParams {
  planCode: string;
  userId: string;
  companyId: string;
  email: string;
  name: string;
  returnUrl: string;
  cancelUrl: string;
}

interface PayPalSubscription {
  id: string;
  status: string;
  links: Array<{ rel: string; href: string }>;
}

export async function createSubscription(params: CreateSubscriptionParams): Promise<{ subscriptionId: string; approveUrl: string }> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { code: params.planCode as never } });
  if (!plan?.paypalPlanId) {
    throw new Error(`No PayPal plan configured for plan code ${params.planCode}. Sync it from Super Admin > Subscriptions > Plans first.`);
  }

  const [givenName, ...rest] = params.name.trim().split(" ");
  const surname = rest.join(" ") || givenName;

  const subscription = await paypalFetch<PayPalSubscription>("/v1/billing/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      plan_id: plan.paypalPlanId,
      custom_id: buildCustomId({ userId: params.userId, companyId: params.companyId, selectedPlan: params.planCode, email: params.email }),
      subscriber: {
        name: { given_name: givenName, surname },
        email_address: params.email,
      },
      application_context: {
        brand_name: "AI Sales Assistant",
        locale: "en-US",
        return_url: params.returnUrl,
        cancel_url: params.cancelUrl,
        user_action: "SUBSCRIBE_NOW",
      },
    }),
  });

  const approveUrl = subscription.links.find((link) => link.rel === "approve")?.href;
  if (!approveUrl) {
    throw new Error("PayPal subscription created without an approval link.");
  }

  return { subscriptionId: subscription.id, approveUrl };
}

interface PayPalSubscriptionDetails {
  id: string;
  status: string;
  custom_id?: string;
  subscriber?: { payer_id?: string; email_address?: string };
  billing_info?: { next_billing_time?: string };
}

export async function getSubscription(subscriptionId: string): Promise<PayPalSubscriptionDetails> {
  return paypalFetch<PayPalSubscriptionDetails>(`/v1/billing/subscriptions/${subscriptionId}`);
}

export async function suspendSubscription(subscriptionId: string, reason: string): Promise<void> {
  await paypalFetch(`/v1/billing/subscriptions/${subscriptionId}/suspend`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

export async function activateSubscription(subscriptionId: string, reason: string): Promise<void> {
  await paypalFetch(`/v1/billing/subscriptions/${subscriptionId}/activate`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

export async function cancelSubscription(subscriptionId: string, reason: string): Promise<void> {
  await paypalFetch(`/v1/billing/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
}

export async function reviseSubscription(subscriptionId: string, newPayPalPlanId: string): Promise<void> {
  await paypalFetch(`/v1/billing/subscriptions/${subscriptionId}/revise`, {
    method: "POST",
    body: JSON.stringify({ plan_id: newPayPalPlanId }),
  });
}
