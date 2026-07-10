import { prisma } from "../../../../../lib/prisma";
import { PlanEditor } from "./_components/plan-editor";

export default async function SubscriptionPlansPage() {
  const plans = await prisma.subscriptionPlan.findMany({
    orderBy: { monthlyPrice: "asc" },
    include: { prices: { orderBy: { currency: "asc" } } },
  });

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {plans.map((plan) => (
        <PlanEditor
          key={plan.code}
          plan={{
            code: plan.code,
            name: plan.name,
            monthlyPrice: Number(plan.monthlyPrice),
            yearlyPrice: plan.yearlyPrice !== null ? Number(plan.yearlyPrice) : null,
            setupFee: Number(plan.setupFee),
            currency: plan.currency,
            maxUsers: plan.maxUsers,
            smsEnabled: plan.smsEnabled,
            whatsappEnabled: plan.whatsappEnabled,
            apiEnabled: plan.apiEnabled,
            isActive: plan.isActive,
            stripePriceId: plan.stripePriceId,
            lastSyncedAt: plan.lastSyncedAt ? plan.lastSyncedAt.toISOString() : null,
            prices: plan.prices.map((p) => ({
              currency: p.currency,
              monthlyPrice: Number(p.monthlyPrice),
              setupFee: Number(p.setupFee),
              stripePriceId: p.stripePriceId,
            })),
          }}
        />
      ))}
    </div>
  );
}
