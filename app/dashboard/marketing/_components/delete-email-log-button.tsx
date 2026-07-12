"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteEmailLogAction } from "../actions";
import { ConfirmDeleteEmailModal } from "./confirm-delete-email-modal";
import type { LanguageDictionary } from "../../../../utils/languages";

export function DeleteEmailLogButton({
  logId,
  recipient,
  dict,
}: {
  logId: string;
  recipient: string;
  dict: LanguageDictionary;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={dict.marketingCenter.emailHistory.deleteRecordLabel}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>

      <ConfirmDeleteEmailModal
        open={open}
        recipient={recipient}
        pending={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          const formData = new FormData();
          formData.set("logId", logId);
          startTransition(async () => {
            await deleteEmailLogAction(formData);
            setOpen(false);
          });
        }}
        dict={dict}
      />
    </>
  );
}
