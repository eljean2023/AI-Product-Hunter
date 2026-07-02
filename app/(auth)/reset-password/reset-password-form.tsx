"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, Loader2, TriangleAlert } from "lucide-react";
import { resetPasswordAction, INITIAL_AUTH_ACTION_STATE, type AuthErrorCode } from "../actions";
import { getDictionary, type Locale } from "../../../utils/languages";
import { LocaleToggle } from "../../../components/locale-toggle";

function errorMessage(errorCode: AuthErrorCode | undefined, dict: ReturnType<typeof getDictionary>): string | null {
  if (!errorCode) return null;
  if (errorCode === "INVALID_TOKEN") return dict.auth.resetPassword.invalidTokenError;
  if (errorCode === "VALIDATION_ERROR") return dict.status.logValidationError;
  return dict.auth.register.genericError;
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [locale, setLocale] = useState<Locale>("en");
  const dict = getDictionary(locale);
  const [state, formAction, isPending] = useActionState(resetPasswordAction, INITIAL_AUTH_ACTION_STATE);
  const message = errorMessage(state.errorCode, dict);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">{dict.auth.resetPassword.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{dict.auth.resetPassword.subtitle}</p>
        </div>
        <LocaleToggle locale={locale} onChange={setLocale} />
      </div>

      {state.status === "success" ? (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{dict.auth.resetPassword.successMessage}</span>
        </div>
      ) : (
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="token" value={token} />

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-300">
              {dict.auth.resetPassword.passwordLabel}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-300">
              {dict.auth.resetPassword.confirmPasswordLabel}
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>

          {message && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isPending || !token}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {dict.auth.resetPassword.submitButtonLoading}
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                {dict.auth.resetPassword.submitButton}
              </>
            )}
          </button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link href="/login" className="text-emerald-300 hover:text-emerald-200">
          {dict.auth.resetPassword.backToLoginLink}
        </Link>
      </p>
    </div>
  );
}
