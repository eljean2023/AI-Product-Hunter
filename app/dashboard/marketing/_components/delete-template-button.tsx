"use client";

import { Trash2 } from "lucide-react";
import { deleteTemplateAction } from "../actions";

export function DeleteTemplateButton({ templateId }: { templateId: string }) {
  return (
    <form
      action={deleteTemplateAction}
      onSubmit={(event) => {
        if (!window.confirm("Delete this template? This cannot be undone.")) event.preventDefault();
      }}
    >
      <input type="hidden" name="templateId" value={templateId} />
      <button
        type="submit"
        aria-label="Delete template"
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
