import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "../../../lib/prisma";
import { SubscriptionPlanCode } from "../../../generated/prisma/client";
import type { PlanPickerPlan } from "../../../components/billing/plan-picker";
import { resolveInitialLocale } from "../../../lib/locale/detectLocale";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Register — AI Sales Assistant",
};

export default async function RegisterPage() {
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();
  const paidPlans = await prisma.subscriptionPlan.findMany({
    where: { code: { in: [SubscriptionPlanCode.STARTER, SubscriptionPlanCode.PROFESSIONAL] } },
    orderBy: { monthlyPrice: "asc" },
  });
  const plans: PlanPickerPlan[] = paidPlans.map((plan) => ({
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

  return (
    <Suspense>
      <RegisterForm plans={plans} initialLocale={initialLocale} wasExplicitLocale={wasExplicit} />
    </Suspense>
  );
}
