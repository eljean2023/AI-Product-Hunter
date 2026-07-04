import { prisma } from "../prisma";
import type { SubscriptionPlan } from "../../generated/prisma/client";
import { paypalFetch } from "./client";
import { ensureProduct } from "./products";

interface PayPalPlan {
  id: string;
}

function formatAmount(value: SubscriptionPlan["monthlyPrice"]): string {
  return Number(value).toFixed(2);
}

// Creates or updates the live PayPal billing plan for a SubscriptionPlan row, keeping
// paypalPlanId + lastSyncedAt in sync with Postgres. Monthly billing only in this phase
// (yearlyPrice is display-only) — see plan doc for rationale.
export async function syncPlanToPayPal(plan: SubscriptionPlan): Promise<{ paypalPlanId: string }> {
  let paypalPlanId = plan.paypalPlanId;

  if (!paypalPlanId) {
    const productId = await ensureProduct();
    const created = await paypalFetch<PayPalPlan>("/v1/billing/plans", {
      method: "POST",
      body: JSON.stringify({
        product_id: productId,
        name: plan.name,
        description: `${plan.name} plan — billed monthly`,
        // PayPal creates plans as ACTIVE by default; setting status explicitly here means
        // we don't need a follow-up activate call, which fails with 422 when the plan is
        // already in the target state (e.g. activating a plan that's already active).
        status: plan.isActive ? "ACTIVE" : "INACTIVE",
        billing_cycles: [
          {
            frequency: { interval_unit: "MONTH", interval_count: 1 },
            tenure_type: "REGULAR",
            sequence: 1,
            total_cycles: 0,
            pricing_scheme: {
              fixed_price: { value: formatAmount(plan.monthlyPrice), currency_code: plan.currency },
            },
          },
        ],
        payment_preferences: {
          auto_bill_outstanding: true,
          payment_failure_threshold: 2,
        },
      }),
    });
    paypalPlanId = created.id;

    // Persist right away so a failure in a later step (e.g. toggling status below) can't
    // cause the next sync attempt to create a duplicate orphaned PayPal product/plan.
    await prisma.subscriptionPlan.update({
      where: { id: plan.id },
      data: { paypalPlanId, lastSyncedAt: new Date() },
    });
  } else {
    await paypalFetch(`/v1/billing/plans/${paypalPlanId}/update-pricing-schemes`, {
      method: "POST",
      body: JSON.stringify({
        pricing_schemes: [
          {
            billing_cycle_sequence: 1,
            pricing_scheme: {
              fixed_price: { value: formatAmount(plan.monthlyPrice), currency_code: plan.currency },
            },
          },
        ],
      }),
    });

    await paypalFetch(`/v1/billing/plans/${paypalPlanId}/${plan.isActive ? "activate" : "deactivate"}`, {
      method: "POST",
    });

    await prisma.subscriptionPlan.update({
      where: { id: plan.id },
      data: { lastSyncedAt: new Date() },
    });
  }

  return { paypalPlanId };
}
