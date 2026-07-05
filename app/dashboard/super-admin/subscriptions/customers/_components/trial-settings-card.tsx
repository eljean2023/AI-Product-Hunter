import { Card } from "../../../../../../components/ui/card";
import { updateDefaultTrialDaysAction } from "../actions";

// Global default for new signups (lib/subscriptions/trial.ts getDefaultTrialDays). Changing
// this only affects companies that sign up afterward — existing trials keep whatever
// trialEndsAt they already have; use the per-row Extend/Reset actions below to change those.
export function TrialSettingsCard({ defaultTrialDays }: { defaultTrialDays: number }) {
  return (
    <Card>
      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Trial Settings</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Default trial length applied to new signups. Currently <strong>{defaultTrialDays} days</strong>.
      </p>
      <form action={updateDefaultTrialDaysAction} className="mt-3 flex items-center gap-2">
        <input
          type="number"
          name="defaultTrialDays"
          min={1}
          max={365}
          defaultValue={defaultTrialDays}
          className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        />
        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600"
        >
          Save
        </button>
      </form>
    </Card>
  );
}
