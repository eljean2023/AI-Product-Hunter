import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "../../../lib/prisma";
import { SubscriptionPlanCode } from "../../../generated/prisma/client";
import type { PlanPickerPlan } from "../../../components/billing/plan-picker";
import { resolveInitialLocale } from "../../../lib/locale/detectLocale";
import { resolveRequestCurrency } from "../../../lib/currency/detectCurrency";
import { findLocalizedPrice } from "../../../lib/pricing/findLocalizedPrice";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Register — AI Sales Assistant",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ currency?: string }>;
}) {
  const { currency: explicitCurrency } = await searchParams;
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();
  const currency = await resolveRequestCurrency(explicitCurrency);
  const paidPlans = await prisma.subscriptionPlan.findMany({
    where: { code: { in: [SubscriptionPlanCode.STARTER, SubscriptionPlanCode.PROFESSIONAL] } },
    orderBy: { monthlyPrice: "asc" },
    include: { prices: true },
  });
  // Same localized-price lookup the billing page uses — without it this preview always showed
  // the plan's base (USD) price even when the visitor was quoted (and is about to be redirected
  // to checkout in) a different currency like MXN.
  const plans: PlanPickerPlan[] = paidPlans.map((plan) => {
    const localized = findLocalizedPrice(plan.prices, currency);
    return {
      code: plan.code,
      name: plan.name,
      monthlyPrice: localized ? Number(localized.monthlyPrice) : Number(plan.monthlyPrice),
      setupFee: localized ? Number(localized.setupFee) : Number(plan.setupFee),
      currency: localized ? localized.currency : plan.currency,
      maxUsers: plan.maxUsers,
      smsEnabled: plan.smsEnabled,
      whatsappEnabled: plan.whatsappEnabled,
      apiEnabled: plan.apiEnabled,
    };
  });

  return (
    <Suspense>
      <RegisterForm plans={plans} initialLocale={initialLocale} wasExplicitLocale={wasExplicit} currency={currency} />
    </Suspense>
  );
}
