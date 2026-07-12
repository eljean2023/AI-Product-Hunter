"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { wrapEmailBody, escapeHtml } from "../../../../lib/email/signature";
import type { LanguageDictionary } from "../../../../utils/languages";

// Renders the exact same \n -> <br/> transform + signature wrap that sendBulkEmailAction uses to
// build the outbound HTML (app/dashboard/marketing/actions.ts), so this preview always matches
// what's actually sent.
export function PreviewEmailModal({
  open,
  onClose,
  subject,
  message,
  dict,
}: {
  open: boolean;
  onClose: () => void;
  subject: string;
  message: string;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.previewEmailModal;
  const shared = dict.marketingCenter.shared;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!open || !mounted) return null;

  // Mirrors the escaping in sendBulkEmailAction (app/dashboard/marketing/actions.ts) so the
  // preview always matches what's actually sent.
  const html = wrapEmailBody(`<p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>`);

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
        <button
          type="button"
          onClick={onClose}
          aria-label={shared.closeLabel}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t.title}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.subtitle}</p>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs uppercase tracking-wide text-slate-400">{t.subjectLabel}</p>
          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{subject || t.noSubject}</p>
        </div>

        <div className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {message ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-slate-400">{t.noMessage}</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
