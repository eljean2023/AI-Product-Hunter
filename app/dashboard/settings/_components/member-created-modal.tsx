"use client";

import { createPortal } from "react-dom";
import { KeyRound, X } from "lucide-react";
import { CopyButton } from "../../../../components/ui/copy-button";
import type { LanguageDictionary } from "../../../../utils/languages";

interface MemberCreatedModalProps {
  open: boolean;
  onClose: () => void;
  dict: LanguageDictionary;
  name: string;
  email: string;
  tempPassword: string;
}

// Shown once, right after createTeamMemberAction succeeds — the admin's only chance to see
// (and copy) the server-generated temporary password. Follows the same modal pattern as
// app/dashboard/_components/locked-feature-modal.tsx (createPortal, fixed overlay, centered card).
export function MemberCreatedModal({ open, onClose, dict, name, email, tempPassword }: MemberCreatedModalProps) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.teamSettings.modalCloseButton}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
          <KeyRound className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">{dict.teamSettings.savePasswordTitle}</p>

        <div className="mt-4 space-y-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{dict.teamSettings.modalNameLabel}</p>
            <p className="text-sm text-slate-800 dark:text-slate-200">{name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{dict.teamSettings.modalEmailLabel}</p>
            <p className="text-sm text-slate-800 dark:text-slate-200">{email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{dict.teamSettings.modalPasswordLabel}</p>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
              <code className="flex-1 text-sm text-slate-900 dark:text-slate-100">{tempPassword}</code>
              <CopyButton value={tempPassword} label={dict.teamSettings.copyPasswordButton} />
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-amber-700 dark:text-amber-300">{dict.teamSettings.savePasswordOnceNotice}</p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg bg-emerald-500 px-3 py-2 text-center text-sm font-medium text-white hover:bg-emerald-600"
        >
          {dict.teamSettings.modalCloseButton}
        </button>
      </div>
    </div>,
    document.body,
  );
}
