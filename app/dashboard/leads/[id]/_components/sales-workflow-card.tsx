"use client";

import { useActionState, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSalesWorkflowAction } from "../actions";
import { INITIAL_SALES_WORKFLOW_STATE } from "../sales-workflow-state";
import { NEXT_ACTION_OPTIONS, SALES_STATUS_OPTIONS } from "../../../../../lib/leads/constants";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

function toDatetimeLocalValue(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500";

export function SalesWorkflowCard({
  leadId,
  currentSalesStatus,
  currentNextAction,
  currentFollowUpAt,
  dict,
  sandboxMode = false,
}: {
  leadId: string;
  currentSalesStatus: string;
  currentNextAction: string | null;
  currentFollowUpAt: Date | null;
  dict: LanguageDictionary;
  sandboxMode?: boolean;
}) {
  const boundAction = updateSalesWorkflowAction.bind(null, leadId);
  const [state, formAction, isPending] = useActionState(boundAction, INITIAL_SALES_WORKFLOW_STATE);
  const { toast } = useToast();
  // Naive "YYYY-MM-DDTHH:mm" straight out of the datetime-local input — never sent to the
  // server as-is. Converted to a real UTC instant below, in the browser, where `new Date(...)`
  // correctly resolves against the user's actual timezone (unlike the server, which has no way
  // to know it and would silently parse in its own runtime timezone instead).
  const [followUpAtLocal, setFollowUpAtLocal] = useState(toDatetimeLocalValue(currentFollowUpAt));
  const followUpAtUtcIso = followUpAtLocal ? new Date(followUpAtLocal).toISOString() : "";

  return (
    <form
      action={formAction}
      className="space-y-3"
      onSubmit={(event) => {
        if (!sandboxMode) return;
        event.preventDefault();
        toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
      }}
    >
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
          {dict.followUp.salesStatusLabel}
        </span>
        <select name="salesStatus" defaultValue={currentSalesStatus} className={inputClass}>
          {SALES_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {dict.followUp.salesStatusOptions[option]}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
          {dict.followUp.nextActionLabel}
        </span>
        <select name="nextAction" defaultValue={currentNextAction ?? ""} className={inputClass}>
          <option value="">{dict.followUp.nextActionNone}</option>
          {NEXT_ACTION_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {dict.followUp.nextActionOptions[option]}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
          {dict.followUp.followUpAtLabel}
        </span>
        <input
          type="datetime-local"
          value={followUpAtLocal}
          onChange={(event) => setFollowUpAtLocal(event.target.value)}
          className={inputClass}
        />
        <input type="hidden" name="followUpAt" value={followUpAtUtcIso} />
      </label>

      {state.status === "error" && (
        <p className="text-xs text-red-600 dark:text-red-400">{state.errorMessage}</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {isPending ? dict.followUp.saveButtonLoading : dict.followUp.saveButton}
      </button>
    </form>
  );
}
