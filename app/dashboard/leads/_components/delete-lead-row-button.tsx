"use client";

import { Trash2 } from "lucide-react";
import { deleteLeadFromListAction } from "../actions";
import type { LanguageDictionary } from "../../../../utils/languages";

export function DeleteLeadRowButton({ leadId, dict }: { leadId: string; dict: LanguageDictionary }) {
  return (
    <form
      action={deleteLeadFromListAction}
      onSubmit={(event) => {
        if (!window.confirm(dict.leadDetail.deleteLeadConfirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="leadId" value={leadId} />
      <button
        type="submit"
        aria-label={dict.leadDetail.deleteLeadButton}
        title={dict.leadDetail.deleteLeadButton}
        className="rounded-lg p-1.5 text-red-600 transition-colors duration-200 hover:bg-red-500/10 dark:text-red-400"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}
