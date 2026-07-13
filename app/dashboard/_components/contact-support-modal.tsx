"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, LifeBuoy, X } from "lucide-react";
import { submitSupportRequestAction } from "../../../lib/support/actions";
import { INITIAL_SUPPORT_REQUEST_STATE } from "../../../lib/support/support-request-state";
import type { LanguageDictionary } from "../../../utils/languages";

const NAV_TRIGGER_CLASS =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500";

// Dashboard-only "Contact Support" entry point — rendered from the sidebar (see
// dashboard-shell.tsx). Never receives or renders the underlying SUPPORT_EMAIL address; the
// server action (lib/support/actions.ts) is the only place that knows it.
export function ContactSupportModal({ dict, onNavigate }: { dict: LanguageDictionary; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // View is the source of truth for what's rendered — kept separate from state.status so
  // reopening the modal after a successful submission starts back at a blank form instead of
  // immediately re-showing the previous success panel (useActionState's state otherwise
  // persists for the life of this component, since closing the modal doesn't unmount it).
  const [view, setView] = useState<"form" | "success">("form");
  const [state, formAction, isPending] = useActionState(submitSupportRequestAction, INITIAL_SUPPORT_REQUEST_STATE);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (state.status === "success") setView("success");
  }, [state]);

  function handleTriggerClick() {
    setOpen(true);
    onNavigate?.();
  }

  function handleClose() {
    setOpen(false);
    setView("form");
  }

  return (
    <>
      <button type="button" onClick={handleTriggerClick} className={NAV_TRIGGER_CLASS}>
        <LifeBuoy className="h-4 w-4" />
        {dict.contactSupport.navLink}
      </button>

      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleClose} />
            <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>

              {view === "success" ? (
                <div className="pt-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">{dict.contactSupport.successMessage}</p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-5 w-full rounded-lg bg-emerald-500 px-3 py-2 text-center text-sm font-medium text-white hover:bg-emerald-600"
                  >
                    {dict.contactSupport.closeButton}
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{dict.contactSupport.modalTitle}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.contactSupport.modalSubtitle}</p>

                  {state.status === "error" && (
                    <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                      {state.errorMessage}
                    </div>
                  )}

                  <form action={formAction} className="mt-4 space-y-3">
                    <Field label={dict.contactSupport.subjectLabel}>
                      <input name="subject" required placeholder={dict.contactSupport.subjectPlaceholder} className={inputClass} />
                    </Field>
                    <Field label={dict.contactSupport.messageLabel}>
                      <textarea name="message" required rows={5} placeholder={dict.contactSupport.messagePlaceholder} className={inputClass} />
                    </Field>

                    <div className="mt-5 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                      >
                        {dict.contactSupport.cancelButton}
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isPending ? dict.contactSupport.submitButtonLoading : dict.contactSupport.submitButton}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      {children}
    </label>
  );
}
