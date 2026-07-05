"use client";

import { useActionState, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Plus, X } from "lucide-react";
import { createLeadAction } from "../actions";
import { INITIAL_ADD_LEAD_STATE } from "../add-lead-state";
import { NICHE_LABEL_KEYS } from "../../../../lib/leads/constants";
import type { LanguageDictionary } from "../../../../utils/languages";
import { useToast } from "../../../../components/toast/toast-provider";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

const NICHE_CODES = Object.keys(NICHE_LABEL_KEYS);
const SOURCE_OPTIONS = ["referral", "website", "coldCall", "tradeShow", "socialMedia", "advertisement", "other"] as const;

export function AddLeadModal({ dict, locked }: { dict: LanguageDictionary; locked: boolean }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [nicho, setNicho] = useState(NICHE_CODES[0]);
  const [customNicho, setCustomNicho] = useState("");
  const [sourceChoice, setSourceChoice] = useState<(typeof SOURCE_OPTIONS)[number]>("referral");
  const [customSource, setCustomSource] = useState("");
  const [state, formAction, isPending] = useActionState(createLeadAction, INITIAL_ADD_LEAD_STATE);
  const { toast } = useToast();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (state.status === "success") {
      setOpen(false);
      toast({ title: dict.addLead.successToastTitle, description: dict.addLead.successToastDescription, variant: "success" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function handleTriggerClick() {
    if (locked) {
      setLockedModalOpen(true);
      return;
    }
    setOpen(true);
  }

  function guardSubmit(event: FormEvent<HTMLFormElement>): void {
    if (locked) {
      event.preventDefault();
      setLockedModalOpen(true);
    }
  }

  const effectiveNicho = nicho === "__other__" ? customNicho : nicho;
  const effectiveSource = sourceChoice === "other" ? customSource : dict.addLead.sourceOptions[sourceChoice];

  return (
    <>
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      <button
        type="button"
        onClick={handleTriggerClick}
        className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-emerald-600"
      >
        <Plus className="h-4 w-4" />
        {dict.addLead.button}
      </button>

      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-emerald-500/10 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{dict.addLead.modalTitle}</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.addLead.modalSubtitle}</p>

              {state.status === "error" && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                  {state.errorMessage}
                </div>
              )}

              <form action={formAction} onSubmit={guardSubmit} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label={dict.addLead.firstNameLabel}>
                    <input name="firstName" required placeholder={dict.addLead.firstNamePlaceholder} className={inputClass} />
                  </Field>
                  <Field label={dict.addLead.lastNameLabel}>
                    <input name="lastName" required placeholder={dict.addLead.lastNamePlaceholder} className={inputClass} />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label={dict.addLead.emailLabel}>
                    <input type="email" name="email" required placeholder={dict.addLead.emailPlaceholder} className={inputClass} />
                  </Field>
                  <Field label={dict.addLead.phoneLabel}>
                    <input name="phone" required placeholder={dict.addLead.phonePlaceholder} className={inputClass} />
                  </Field>
                </div>

                <Field label={dict.addLead.companyLabel}>
                  <input name="companyName" placeholder={dict.addLead.companyPlaceholder} className={inputClass} />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label={dict.addLead.industryLabel}>
                    <select value={nicho} onChange={(e) => setNicho(e.target.value)} className={inputClass}>
                      {NICHE_CODES.map((code) => (
                        <option key={code} value={code}>
                          {dict.form.nicheOptions[NICHE_LABEL_KEYS[code]]}
                        </option>
                      ))}
                      <option value="__other__">{dict.addLead.industryOtherOption}</option>
                    </select>
                    {nicho === "__other__" && (
                      <input
                        value={customNicho}
                        onChange={(e) => setCustomNicho(e.target.value)}
                        placeholder={dict.addLead.industryOtherPlaceholder}
                        className={`${inputClass} mt-2`}
                      />
                    )}
                  </Field>

                  <Field label={dict.addLead.sourceLabel}>
                    <select
                      value={sourceChoice}
                      onChange={(e) => setSourceChoice(e.target.value as (typeof SOURCE_OPTIONS)[number])}
                      className={inputClass}
                    >
                      {SOURCE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {dict.addLead.sourceOptions[option]}
                        </option>
                      ))}
                    </select>
                    {sourceChoice === "other" && (
                      <input
                        value={customSource}
                        onChange={(e) => setCustomSource(e.target.value)}
                        placeholder={dict.addLead.sourceOtherPlaceholder}
                        className={`${inputClass} mt-2`}
                      />
                    )}
                  </Field>
                </div>

                <input type="hidden" name="nicho" value={effectiveNicho} />
                <input type="hidden" name="source" value={effectiveSource} />

                <Field label={dict.addLead.notesLabel}>
                  <textarea name="message" rows={3} placeholder={dict.addLead.notesPlaceholder} className={inputClass} />
                </Field>

                <Field label={dict.addLead.statusLabel}>
                  <select name="status" defaultValue="PENDIENTE" className={inputClass}>
                    <option value="PENDIENTE">{dict.status.pending}</option>
                    <option value="CALIFICADO">{dict.status.qualified}</option>
                    <option value="CITA_AGENDADA">{dict.status.appointmentScheduled}</option>
                  </select>
                </Field>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    {dict.addLead.cancelButton}
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPending ? dict.addLead.saveButtonLoading : dict.addLead.saveButton}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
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
