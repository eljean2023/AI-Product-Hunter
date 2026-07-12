"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { LanguageDictionary } from "../../../../utils/languages";

export function ConfirmDeleteEmailModal({
  open,
  recipient,
  pending,
  onCancel,
  onConfirm,
  dict,
}: {
  open: boolean;
  recipient: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.confirmDeleteEmailModal;
  const shared = dict.marketingCenter.shared;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!open || !mounted) return null;

  const [before, after] = t.description.split("{recipient}");

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
        <button
          type="button"
          onClick={onCancel}
          aria-label={shared.closeLabel}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t.title}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {before}
          <span className="font-medium text-slate-700 dark:text-slate-300">{recipient}</span>
          {after}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            {shared.cancelButton}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? t.deletingButton : t.deleteButton}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
