"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { updateLeadStatusAction } from "../actions";
import { INITIAL_LEAD_STATUS_STATE } from "../lead-status-state";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

export function LeadStatusControl({
  leadId,
  currentStatus,
  dict,
  sandboxMode = false,
}: {
  leadId: string;
  currentStatus: string;
  dict: LanguageDictionary;
  sandboxMode?: boolean;
}) {
  const boundAction = updateLeadStatusAction.bind(null, leadId);
  const [state, formAction, isPending] = useActionState(boundAction, INITIAL_LEAD_STATUS_STATE);
  const { toast } = useToast();

  const statusOptions: { value: string; label: string }[] = [
    { value: "PENDIENTE", label: dict.status.pending },
    { value: "CALIFICADO", label: dict.status.qualified },
    { value: "CITA_AGENDADA", label: dict.status.appointmentScheduled },
  ];

  return (
    <form
      action={formAction}
      className="flex items-center gap-2"
      onSubmit={(event) => {
        if (!sandboxMode) return;
        event.preventDefault();
        toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
      }}
    >
      <select
        name="status"
        defaultValue={currentStatus}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        aria-label={dict.leadDetail.statusUpdateLabel}
        className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 outline-none transition-colors duration-200 hover:bg-emerald-500/20 dark:text-emerald-300"
      >
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
      {state.status === "error" && <span className="text-xs text-red-600 dark:text-red-400">{state.errorMessage}</span>}
    </form>
  );
}
