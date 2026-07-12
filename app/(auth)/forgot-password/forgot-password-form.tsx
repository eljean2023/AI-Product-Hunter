"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail, TriangleAlert } from "lucide-react";
import { requestPasswordResetAction } from "../actions";
import { INITIAL_AUTH_ACTION_STATE } from "../auth-state";
import { getDictionary, type Locale } from "../../../utils/languages";
import { LocaleToggle } from "../../../components/locale-toggle";
import { usePublicLocale } from "../../../lib/locale/usePublicLocale";

export function ForgotPasswordForm({
  initialLocale,
  wasExplicitLocale,
}: {
  initialLocale: Locale;
  wasExplicitLocale: boolean;
}) {
  const [locale, setLocale] = usePublicLocale(initialLocale, wasExplicitLocale);
  const dict = getDictionary(locale);
  const [state, formAction, isPending] = useActionState(requestPasswordResetAction, INITIAL_AUTH_ACTION_STATE);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.auth.forgotPassword.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.auth.forgotPassword.subtitle}</p>
        </div>
        <LocaleToggle locale={locale} onChange={setLocale} />
      </div>

      {state.status === "success" ? (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{dict.auth.forgotPassword.successMessage}</span>
        </div>
      ) : (
        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {dict.auth.forgotPassword.emailLabel}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </div>

          {state.status === "error" && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{state.errorCode === "RATE_LIMITED" ? dict.auth.rateLimitedError : dict.status.logValidationError}</span>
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
                {dict.auth.forgotPassword.submitButtonLoading}
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" />
                {dict.auth.forgotPassword.submitButton}
              </>
            )}
          </button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link href="/login" className="text-emerald-600 hover:text-emerald-600 dark:text-emerald-300 dark:hover:text-emerald-200">
          {dict.auth.forgotPassword.backToLoginLink}
        </Link>
      </p>
    </div>
  );
}
