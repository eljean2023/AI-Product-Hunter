"use client";

import { useActionState } from "react";
import { PlanPicker, type PlanPickerPlan } from "../../../../components/billing/plan-picker";
import { getDictionary, type Locale } from "../../../../utils/languages";
import { changeMyPlanAction } from "../manage-actions";
import { INITIAL_MANAGE_SUBSCRIPTION_STATE } from "../manage-actions-state";
import { useSimulationToast } from "./use-simulation-toast";

interface UpgradePlanPickerProps {
  plans: PlanPickerPlan[];
  currentPlanCode: string;
  locale: Locale;
}

// Switches between paid tiers (Starter <-> Professional) via changeMyPlanAction, which revises
// the existing Stripe subscription in place instead of creating a new one — unlike the
// checkout-redirect Link used for the FREE-plan case, where there's no existing subscription to
// revise. Keeping these paths separate avoids ever creating a duplicate Stripe subscription.
export function UpgradePlanPicker({ plans, currentPlanCode, locale }: UpgradePlanPickerProps) {
  const { billing } = getDictionary(locale);
  const [state, formAction, pending] = useActionState(changeMyPlanAction, INITIAL_MANAGE_SUBSCRIPTION_STATE);
  useSimulationToast(state, billing.simulationToast.planChanged, billing.simulationToast);

  return (
    <PlanPicker
      plans={plans}
      locale={locale}
      currentPlanCode={currentPlanCode}
      renderAction={(plan) => (
        <form action={formAction}>
          <input type="hidden" name="newPlanCode" value={plan.code} />
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? billing.switchingButton : billing.switchToPlanButton.replace("{plan}", plan.name)}
          </button>
        </form>
      )}
    />
  );
}
