"use client";

import { Trash2 } from "lucide-react";
import { deleteLeadAction } from "../actions";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

export function DeleteLeadButton({
  leadId,
  dict,
  sandboxMode = false,
}: {
  leadId: string;
  dict: LanguageDictionary;
  sandboxMode?: boolean;
}) {
  const { toast } = useToast();

  return (
    <form
      action={deleteLeadAction}
      onSubmit={(event) => {
        if (sandboxMode) {
          event.preventDefault();
          toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
          return;
        }
        if (!window.confirm(dict.leadDetail.deleteLeadConfirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="leadId" value={leadId} />
      <button
        type="submit"
        aria-label={dict.leadDetail.deleteLeadButton}
        className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-700 transition-colors duration-200 hover:bg-red-500/20 dark:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
        {dict.leadDetail.deleteLeadButton}
      </button>
    </form>
  );
}
