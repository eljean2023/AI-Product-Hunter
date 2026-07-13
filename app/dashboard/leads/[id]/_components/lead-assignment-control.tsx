"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { assignLeadAction } from "../actions";
import { INITIAL_ASSIGN_LEAD_STATE } from "../assign-lead-state";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

export interface AssignableMember {
  id: string;
  name: string;
}

export function LeadAssignmentControl({
  leadId,
  currentAssignedToId,
  members,
  dict,
  sandboxMode = false,
}: {
  leadId: string;
  currentAssignedToId: string | null;
  members: AssignableMember[];
  dict: LanguageDictionary;
  sandboxMode?: boolean;
}) {
  const boundAction = assignLeadAction.bind(null, leadId);
  const [state, formAction, isPending] = useActionState(boundAction, INITIAL_ASSIGN_LEAD_STATE);
  const { toast } = useToast();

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
        name="assignedToId"
        defaultValue={currentAssignedToId ?? ""}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        aria-label={dict.leadDetail.assignedToUpdateLabel}
        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 outline-none transition-colors duration-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:bg-slate-800/60"
      >
        <option value="">{dict.leadDetail.assignedToUnassignedOption}</option>
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
      {state.status === "error" && <span className="text-xs text-red-600 dark:text-red-400">{state.errorMessage}</span>}
    </form>
  );
}
