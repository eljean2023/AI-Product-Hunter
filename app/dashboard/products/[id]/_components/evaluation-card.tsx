"use client";

import { useActionState, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { updateEvaluationAction } from "../actions";
import { INITIAL_EVALUATION_STATE } from "../evaluation-state";
import { EVALUATION_STATUS_OPTIONS } from "../../../../../lib/products/constants";
import type { LanguageDictionary } from "../../../../../utils/languages";
import { useToast } from "../../../../../components/toast/toast-provider";

function toDatetimeLocalValue(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500";

export function EvaluationCard({
  productId,
  currentEvaluationStatus,
  currentNextStep,
  currentReviewAt,
  dict,
  sandboxMode = false,
}: {
  productId: string;
  currentEvaluationStatus: string;
  currentNextStep: string | null;
  currentReviewAt: Date | null;
  dict: LanguageDictionary;
  sandboxMode?: boolean;
}) {
  const boundAction = updateEvaluationAction.bind(null, productId);
  const [state, formAction, isPending] = useActionState(boundAction, INITIAL_EVALUATION_STATE);
  const { toast } = useToast();
  const [reviewAtLocal, setReviewAtLocal] = useState(toDatetimeLocalValue(currentReviewAt));
  const reviewAtUtcIso = reviewAtLocal ? new Date(reviewAtLocal).toISOString() : "";

  return (
    <form
      action={formAction}
      className="space-y-3"
      onSubmit={(event) => {
        if (!sandboxMode) return;
        event.preventDefault();
        toast({ title: dict.demoSandbox.mutationToastTitle, description: dict.demoSandbox.mutationToastDescription });
      }}
    >
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
          {dict.evaluation.evaluationStatusLabel}
        </span>
        <select name="evaluationStatus" defaultValue={currentEvaluationStatus} className={inputClass}>
          {EVALUATION_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {dict.evaluation.evaluationStatusOptions[option]}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{dict.evaluation.nextStepLabel}</span>
        <input name="nextStep" defaultValue={currentNextStep ?? ""} placeholder={dict.evaluation.nextStepPlaceholder} className={inputClass} />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">{dict.evaluation.reviewAtLabel}</span>
        <input
          type="datetime-local"
          value={reviewAtLocal}
          onChange={(event) => setReviewAtLocal(event.target.value)}
          className={inputClass}
        />
        <input type="hidden" name="reviewAt" value={reviewAtUtcIso} />
      </label>

      {state.status === "error" && <p className="text-xs text-red-600 dark:text-red-400">{state.errorMessage}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {isPending ? dict.evaluation.saveButtonLoading : dict.evaluation.saveButton}
      </button>
    </form>
  );
}
