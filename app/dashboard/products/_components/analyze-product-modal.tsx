"use client";

import { useActionState, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { analyzeProductAction } from "../actions";
import { INITIAL_ADD_PRODUCT_STATE } from "../add-product-state";
import { CATEGORY_LABEL_KEYS, COMPETITION_LEVEL_OPTIONS, DEMAND_LEVEL_OPTIONS } from "../../../../lib/products/constants";
import type { LanguageDictionary } from "../../../../utils/languages";
import { useToast } from "../../../../components/toast/toast-provider";
import { LockedFeatureModal } from "../../_components/locked-feature-modal";

const CATEGORY_CODES = Object.keys(CATEGORY_LABEL_KEYS);

// "HomeGarden" -> "Home Garden". Category codes are plain PascalCase identifiers (see
// CATEGORY_LABEL_KEYS) rather than translated dictionary entries — a deliberate simplification,
// same category-code choice for every locale.
function formatCategoryCode(code: string): string {
  return code.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function AnalyzeProductModal({
  dict,
  locked,
  initialName = "",
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: {
  dict: LanguageDictionary;
  locked: boolean;
  initialName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const [mounted, setMounted] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORY_CODES[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [state, formAction, isPending] = useActionState(analyzeProductAction, INITIAL_ADD_PRODUCT_STATE);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (state.status === "success") {
      setOpen(false);
      toast({ title: dict.analyzeProduct.successToastTitle, description: dict.analyzeProduct.successToastDescription, variant: "success" });
      // Jump straight to the scored result — the detail page is where the opportunity score
      // and its explanation (positive signals / risks) actually live, so "after analysis" means
      // landing there, not just refreshing the list in the background.
      if (state.productId) router.push(`/dashboard/products/${state.productId}`);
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

  const effectiveCategory = category === "__other__" ? customCategory : formatCategoryCode(category);

  return (
    <>
      <LockedFeatureModal open={lockedModalOpen} onClose={() => setLockedModalOpen(false)} />
      {!hideTrigger && (
        <button
          type="button"
          onClick={handleTriggerClick}
          className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-2 text-sm font-medium text-white transition-opacity duration-200 hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {dict.analyzeProduct.button}
        </button>
      )}

      {open &&
        mounted &&
        createPortal(
          <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
            <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <div className="relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl dark:border-orange-500/10 dark:bg-stone-950">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-sm font-semibold text-stone-900 dark:text-stone-50">{dict.analyzeProduct.modalTitle}</p>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{dict.analyzeProduct.modalSubtitle}</p>

              {state.status === "error" && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                  {state.errorMessage}
                </div>
              )}

              <form action={formAction} onSubmit={guardSubmit} className="mt-4 space-y-3">
                <Field label={dict.analyzeProduct.nameLabel}>
                  <input
                    name="name"
                    required
                    defaultValue={initialName}
                    placeholder={dict.analyzeProduct.namePlaceholder}
                    className={inputClass}
                  />
                </Field>

                <Field label={dict.analyzeProduct.categoryLabel}>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                    {CATEGORY_CODES.map((code) => (
                      <option key={code} value={code}>
                        {formatCategoryCode(code)}
                      </option>
                    ))}
                    <option value="__other__">{dict.analyzeProduct.categoryOtherOption}</option>
                  </select>
                  {category === "__other__" && (
                    <input
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      placeholder={dict.analyzeProduct.categoryOtherPlaceholder}
                      className={`${inputClass} mt-2`}
                    />
                  )}
                </Field>
                <input type="hidden" name="category" value={effectiveCategory} />

                <div className="mt-1 flex items-center gap-2">
                  <span className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
                  <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-stone-400 dark:text-stone-500">
                    {dict.analyzeProduct.optionalSectionLabel}
                  </span>
                  <span className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label={dict.analyzeProduct.supplierCostLabel}>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      name="supplierCost"
                      placeholder={dict.analyzeProduct.supplierCostPlaceholder}
                      className={inputClass}
                    />
                  </Field>
                  <Field label={dict.analyzeProduct.sellingPriceLabel}>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      name="sellingPrice"
                      placeholder={dict.analyzeProduct.sellingPricePlaceholder}
                      className={inputClass}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label={dict.analyzeProduct.competitionLevelLabel}>
                    <select name="competitionLevel" defaultValue="" className={inputClass}>
                      <option value="">—</option>
                      {COMPETITION_LEVEL_OPTIONS.map((level) => (
                        <option key={level} value={level}>
                          {dict.analyzeProduct.levelOptions[level]}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={dict.analyzeProduct.estimatedDemandLabel}>
                    <select name="estimatedDemand" defaultValue="" className={inputClass}>
                      <option value="">—</option>
                      {DEMAND_LEVEL_OPTIONS.map((level) => (
                        <option key={level} value={level}>
                          {dict.analyzeProduct.levelOptions[level]}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-900"
                  >
                    {dict.analyzeProduct.cancelButton}
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2 text-sm font-medium text-white transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPending ? dict.analyzeProduct.saveButtonLoading : dict.analyzeProduct.saveButton}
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
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder-stone-400 outline-none transition-colors duration-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-100 dark:placeholder-stone-500";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-stone-600 dark:text-stone-400">{label}</span>
      {children}
    </label>
  );
}
