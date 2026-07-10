"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { createTemplateAction, updateTemplateAction } from "../actions";
import { INITIAL_TEMPLATE_FORM_STATE } from "../template-state";
import { EMAIL_SENDER_LANGUAGES, type EmailSenderLanguage } from "../../../../lib/marketing/email-sender.schemas";
import { TEMPLATE_CATEGORIES, type TemplateCategoryValue } from "../../../../lib/marketing/template.schemas";
import { CATEGORY_LABELS } from "./template-category-labels";
import { useToast } from "../../../../components/toast/toast-provider";

const LANGUAGE_LABELS: Record<EmailSenderLanguage, string> = { en: "English", es: "Spanish" };

export interface TemplateFormInitial {
  id: string;
  name: string;
  subject: string;
  message: string;
  language: EmailSenderLanguage;
  category: TemplateCategoryValue;
}

export function TemplateFormModal({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial?: TemplateFormInitial | null;
}) {
  const [mounted, setMounted] = useState(false);
  const action = initial ? updateTemplateAction : createTemplateAction;
  const [state, formAction, isPending] = useActionState(action, INITIAL_TEMPLATE_FORM_STATE);
  const { toast } = useToast();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (state.status === "success") {
      toast({ title: initial ? "Template updated." : "Template created.", variant: "success" });
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{initial ? "Edit Template" : "New Template"}</p>

        {state.status === "error" && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {state.errorMessage}
          </div>
        )}

        <form action={formAction} className="mt-4 space-y-3">
          {initial && <input type="hidden" name="id" value={initial.id} />}

          <Field label="Name">
            <input name="name" required defaultValue={initial?.name} placeholder="Roofing Campaign" className={inputClass} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <select name="category" defaultValue={initial?.category ?? "CUSTOM"} className={inputClass}>
                {TEMPLATE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Language">
              <select name="language" defaultValue={initial?.language ?? "en"} className={inputClass}>
                {EMAIL_SENDER_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Subject">
            <input name="subject" required defaultValue={initial?.subject} className={inputClass} />
          </Field>

          <Field label="Message">
            <textarea name="message" required rows={8} defaultValue={initial?.message} className={inputClass} />
          </Field>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      {children}
    </label>
  );
}
