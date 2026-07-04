"use client";

import { useActionState } from "react";
import { PlanPicker, type PlanPickerPlan } from "../../../../components/billing/plan-picker";
import { changeMyPlanAction } from "../manage-actions";
import { INITIAL_MANAGE_SUBSCRIPTION_STATE } from "../manage-actions-state";
import { useSimulationToast } from "./use-simulation-toast";

interface UpgradePlanPickerProps {
  plans: PlanPickerPlan[];
  currentPlanCode: string;
}

// Switches between paid tiers (Starter <-> Professional) via changeMyPlanAction, which revises
// the existing PayPal subscription in place instead of creating a new one — unlike the
// checkout-redirect Link used for the FREE-plan case, where there's no existing subscription to
// revise. Keeping these paths separate avoids ever creating a duplicate PayPal subscription.
export function UpgradePlanPicker({ plans, currentPlanCode }: UpgradePlanPickerProps) {
  const [state, formAction, pending] = useActionState(changeMyPlanAction, INITIAL_MANAGE_SUBSCRIPTION_STATE);
  useSimulationToast(state, "Plan changed.");

  return (
    <PlanPicker
      plans={plans}
      locale="en"
      currentPlanCode={currentPlanCode}
      renderAction={(plan) => (
        <form action={formAction}>
          <input type="hidden" name="newPlanCode" value={plan.code} />
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Switching…" : `Switch to ${plan.name}`}
          </button>
        </form>
      )}
    />
  );
}
