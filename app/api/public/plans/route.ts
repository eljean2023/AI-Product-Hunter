import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";
import { SubscriptionPlanCode } from "../../../../generated/prisma/client";
import type { PlanPickerPlan } from "../../../../components/billing/plan-picker";

// Unauthenticated by design: this is the same Starter/Professional pricing already shown
// publicly on the landing page and the register flow — it lets client components deep inside
// the demo modals (which render both on the public marketing page and inside the authenticated
// dashboard) fetch live plan data without prop-drilling it through every layout in between.
export async function GET() {
  const plans = await prisma.subscriptionPlan.findMany({
    where: { code: { in: [SubscriptionPlanCode.STARTER, SubscriptionPlanCode.PROFESSIONAL] } },
    orderBy: { monthlyPrice: "asc" },
  });

  const payload: PlanPickerPlan[] = plans.map((plan) => ({
    code: plan.code,
    name: plan.name,
    monthlyPrice: Number(plan.monthlyPrice),
    setupFee: Number(plan.setupFee),
    currency: plan.currency,
    maxUsers: plan.maxUsers,
    smsEnabled: plan.smsEnabled,
    whatsappEnabled: plan.whatsappEnabled,
    apiEnabled: plan.apiEnabled,
  }));

  return NextResponse.json(payload);
}
