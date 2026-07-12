"use client";

import { Trash2 } from "lucide-react";
import { deleteTemplateAction } from "../actions";
import type { LanguageDictionary } from "../../../../utils/languages";

export function DeleteTemplateButton({ templateId, dict }: { templateId: string; dict: LanguageDictionary }) {
  const t = dict.marketingCenter.templateCard;
  return (
    <form
      action={deleteTemplateAction}
      onSubmit={(event) => {
        if (!window.confirm(t.deleteConfirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="templateId" value={templateId} />
      <button
        type="submit"
        aria-label={t.deleteLabel}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
