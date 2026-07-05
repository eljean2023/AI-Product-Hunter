"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import { Card } from "../../../../../../components/ui/card";
import { Badge } from "../../../../../../components/ui/badge";
import { updatePlanAction, syncPlanAction, type PlanActionState } from "../actions";

const INITIAL_PLAN_ACTION_STATE: PlanActionState = { status: "idle" };

export interface PlanEditorData {
  code: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number | null;
  setupFee: number;
  currency: string;
  maxUsers: number | null;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  apiEnabled: boolean;
  isActive: boolean;
  stripePriceId: string | null;
  lastSyncedAt: string | null;
}

export function PlanEditor({ plan }: { plan: PlanEditorData }) {
  const [state, formAction, isPending] = useActionState(updatePlanAction, INITIAL_PLAN_ACTION_STATE);

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{plan.code}</h2>
          <p className="text-xs text-slate-500">
            {plan.stripePriceId ? `Stripe price ${plan.stripePriceId}` : "Not yet synced to Stripe"}
          </p>
        </div>
        <Badge variant={plan.isActive ? "success" : "neutral"}>{plan.isActive ? "Active" : "Disabled"}</Badge>
      </div>

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="code" value={plan.code} />

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Name</label>
          <input
            name="name"
            defaultValue={plan.name}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Monthly price</label>
            <input
              name="monthlyPrice"
              type="number"
              min="0"
              step="0.01"
              defaultValue={plan.monthlyPrice}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Yearly price</label>
            <input
              name="yearlyPrice"
              type="number"
              min="0"
              step="0.01"
              defaultValue={plan.yearlyPrice ?? ""}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Setup fee (one-time, first payment only)
          </label>
          <input
            name="setupFee"
            type="number"
            min="0"
            step="0.01"
            defaultValue={plan.setupFee}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Currency</label>
            <input
              name="currency"
              defaultValue={plan.currency}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Max users</label>
            <input
              name="maxUsers"
              type="number"
              min="0"
              step="1"
              placeholder="Unlimited"
              defaultValue={plan.maxUsers ?? ""}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" name="smsEnabled" defaultChecked={plan.smsEnabled} className="h-4 w-4 rounded border-slate-300 accent-emerald-600" />
            SMS enabled
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" name="whatsappEnabled" defaultChecked={plan.whatsappEnabled} className="h-4 w-4 rounded border-slate-300 accent-emerald-600" />
            WhatsApp enabled
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" name="apiEnabled" defaultChecked={plan.apiEnabled} className="h-4 w-4 rounded border-slate-300 accent-emerald-600" />
            API access enabled
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" name="isActive" defaultChecked={plan.isActive} className="h-4 w-4 rounded border-slate-300 accent-emerald-600" />
            Plan active (visible for new checkouts)
          </label>
        </div>

        {state.status === "error" && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
            {state.errorMessage}
          </div>
        )}
        {state.status === "success" && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            Saved.
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
          <button
            type="submit"
            formAction={syncPlanAction}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            <RefreshCw className="h-4 w-4" />
            Sync with Stripe
          </button>
        </div>
        {plan.lastSyncedAt && <p className="text-xs text-slate-500">Last synced {new Date(plan.lastSyncedAt).toLocaleString()}</p>}
      </form>
    </Card>
  );
}
