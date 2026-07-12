"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { saveCurrentAsTemplateAction } from "../actions";
import { INITIAL_TEMPLATE_FORM_STATE, type TemplateFormErrorCode } from "../template-state";
import { EMAIL_SENDER_LANGUAGES, type EmailSenderLanguage } from "../../../../lib/marketing/email-sender.schemas";
import { TEMPLATE_CATEGORIES } from "../../../../lib/marketing/template.schemas";
import { getCategoryLabels } from "./template-category-labels";
import { useToast } from "../../../../components/toast/toast-provider";
import type { LanguageDictionary } from "../../../../utils/languages";

function errorMessage(errorCode: TemplateFormErrorCode | undefined, dict: LanguageDictionary): string | null {
  if (!errorCode) return null;
  if (errorCode === "TEMPLATE_NOT_FOUND") return dict.marketingCenter.errors.templateNotFound;
  return dict.marketingCenter.errors.validationError;
}

export function SaveAsTemplateModal({
  open,
  onClose,
  subject,
  message,
  language,
  dict,
}: {
  open: boolean;
  onClose: () => void;
  subject: string;
  message: string;
  language: EmailSenderLanguage;
  dict: LanguageDictionary;
}) {
  const t = dict.marketingCenter.saveAsTemplateModal;
  const shared = dict.marketingCenter.shared;
  const categoryLabels = getCategoryLabels(dict);
  const [mounted, setMounted] = useState(false);
  const [state, formAction, isPending] = useActionState(saveCurrentAsTemplateAction, INITIAL_TEMPLATE_FORM_STATE);
  const { toast } = useToast();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (state.status === "success") {
      toast({ title: t.savedToast, variant: "success" });
      onClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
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

        {state.status === "error" && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {errorMessage(state.errorCode, dict)}
          </div>
        )}

        <form action={formAction} className="mt-4 space-y-3">
          <input type="hidden" name="subject" value={subject} />
          <input type="hidden" name="message" value={message} />

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{t.nameLabel}</span>
            <input name="name" required autoFocus placeholder={t.namePlaceholder} className={inputClass} />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{t.categoryLabel}</span>
              <select name="category" defaultValue="CUSTOM" className={inputClass}>
                {TEMPLATE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabels[category]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{t.languageLabel}</span>
              <select name="language" defaultValue={language} className={inputClass}>
                {EMAIL_SENDER_LANGUAGES.map((code) => (
                  <option key={code} value={code}>
                    {shared.languageLabels[code]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              {shared.cancelButton}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? shared.savingButton : t.saveButton}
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
