"use client";

import { useActionState, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cancelMySubscriptionAction, reactivateMySubscriptionAction } from "../manage-actions";
import { INITIAL_MANAGE_SUBSCRIPTION_STATE } from "../manage-actions-state";
import { useSimulationToast } from "./use-simulation-toast";
import { getDictionary, type Locale } from "../../../../utils/languages";

const PLAN_LABELS: Record<string, string> = { FREE: "Free", STARTER: "Starter", PROFESSIONAL: "Professional" };

interface ManageSubscriptionModalTriggerProps {
  subscriptionStatus: string;
  subscriptionPlanCode: string;
  stripeSubscriptionId: string;
  currentPeriodEnd: string | null;
  locale: Locale;
}

export function ManageSubscriptionModalTrigger({
  subscriptionStatus,
  subscriptionPlanCode,
  stripeSubscriptionId,
  currentPeriodEnd,
  locale,
}: ManageSubscriptionModalTriggerProps) {
  const { billing } = getDictionary(locale);
  const [open, setOpen] = useState(false);

  const [cancelState, cancelAction, cancelPending] = useActionState(
    cancelMySubscriptionAction,
    INITIAL_MANAGE_SUBSCRIPTION_STATE,
  );
  const [reactivateState, reactivateAction, reactivatePending] = useActionState(
    reactivateMySubscriptionAction,
    INITIAL_MANAGE_SUBSCRIPTION_STATE,
  );

  useSimulationToast(cancelState, billing.simulationToast.subscriptionCanceled, billing.simulationToast);
  useSimulationToast(reactivateState, billing.simulationToast.subscriptionReactivated, billing.simulationToast);

  const canReactivate = subscriptionStatus === "CANCELED" || subscriptionStatus === "PAST_DUE";
  const canCancel = subscriptionStatus === "ACTIVE";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
      >
        {billing.manageSubscriptionButton}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>

              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">{billing.manageSubscriptionModal.title}</h2>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">{billing.manageSubscriptionModal.planLabel}</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-50">
                    {PLAN_LABELS[subscriptionPlanCode] ?? subscriptionPlanCode}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">{billing.manageSubscriptionModal.subscriptionIdLabel}</dt>
                  <dd className="truncate font-mono text-xs text-slate-700 dark:text-slate-300">{stripeSubscriptionId}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">{billing.manageSubscriptionModal.nextBillingDateLabel}</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-50">
                    {currentPeriodEnd ? new Date(currentPeriodEnd).toLocaleDateString() : "—"}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2">
                {canReactivate && (
                  <form action={reactivateAction}>
                    <button
                      type="submit"
                      disabled={reactivatePending}
                      className="w-full rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
                    >
                      {reactivatePending ? billing.manageSubscriptionModal.reactivatingButton : billing.manageSubscriptionModal.reactivateButton}
                    </button>
                  </form>
                )}
                {canCancel && (
                  <form action={cancelAction}>
                    <button
                      type="submit"
                      disabled={cancelPending}
                      className="w-full rounded-lg border border-red-500/30 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
                    >
                      {cancelPending ? billing.manageSubscriptionModal.cancelingButton : billing.manageSubscriptionModal.cancelButton}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
