"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, TriangleAlert, UserPlus } from "lucide-react";
import { registerAction } from "../actions";
import { INITIAL_AUTH_ACTION_STATE, type AuthErrorCode } from "../auth-state";
import { getDictionary, type Locale } from "../../../utils/languages";
import { LocaleToggle } from "../../../components/locale-toggle";
import { PlanPicker, type PlanPickerPlan } from "../../../components/billing/plan-picker";
import { usePublicLocale } from "../../../lib/locale/usePublicLocale";

function errorMessage(errorCode: AuthErrorCode | undefined, dict: ReturnType<typeof getDictionary>): string | null {
  if (!errorCode) return null;
  if (errorCode === "EMAIL_TAKEN") return dict.auth.register.emailTakenError;
  if (errorCode === "VALIDATION_ERROR") return dict.status.logValidationError;
  return dict.auth.register.genericError;
}

export function RegisterForm({
  plans,
  initialLocale,
  wasExplicitLocale,
  currency,
}: {
  plans: PlanPickerPlan[];
  initialLocale: Locale;
  wasExplicitLocale: boolean;
  currency: string;
}) {
  const [locale, setLocale] = usePublicLocale(initialLocale, wasExplicitLocale);
  const dict = getDictionary(locale);
  const [state, formAction, isPending] = useActionState(registerAction, INITIAL_AUTH_ACTION_STATE);
  const message = errorMessage(state.errorCode, dict);
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");
  const selectedPlan = plans.find((p) => p.code === plan);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.auth.register.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.auth.register.subtitle}</p>
        </div>
        <LocaleToggle locale={locale} onChange={setLocale} />
      </div>

      <form action={formAction} className="space-y-4">
        {plan && <input type="hidden" name="plan" value={plan} />}
        <input type="hidden" name="currency" value={currency} />
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.nameLabel}
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.emailLabel}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="companyName" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.companyNameLabel}
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.passwordLabel}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.confirmPasswordLabel}
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            minLength={8}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
          />
        </div>

        {selectedPlan && <PlanPicker plans={[selectedPlan]} locale={locale} renderAction={() => null} />}

        {message && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-700 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {dict.auth.register.submitButtonLoading}
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              {dict.auth.register.submitButton}
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500">
        {dict.auth.register.loginPrompt}{" "}
        <Link href="/login" className="text-emerald-600 hover:text-emerald-600 dark:text-emerald-300 dark:hover:text-emerald-200">
          {dict.auth.register.loginLink}
        </Link>
      </p>
    </div>
  );
}
