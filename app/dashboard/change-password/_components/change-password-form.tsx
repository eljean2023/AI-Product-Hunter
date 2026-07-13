"use client";

import { useActionState } from "react";
import { KeyRound, Loader2, TriangleAlert } from "lucide-react";
import { changePasswordAction } from "../actions";
import { INITIAL_AUTH_ACTION_STATE, type AuthErrorCode } from "../../../(auth)/auth-state";
import { PasswordInput } from "../../../../components/ui/password-input";
import type { LanguageDictionary } from "../../../../utils/languages";

// Same password-rule copy the registration form uses (lib/validation/auth.schemas.ts's
// passwordField emits the same codes everywhere it's used) — reused here instead of
// duplicating the 6 rule strings across 3 locales again.
const VALIDATION_MESSAGES: Record<string, (dict: LanguageDictionary) => string> = {
  password_min: (d) => d.auth.register.validation.passwordMinLength,
  password_uppercase: (d) => d.auth.register.validation.passwordUppercase,
  password_lowercase: (d) => d.auth.register.validation.passwordLowercase,
  password_number: (d) => d.auth.register.validation.passwordNumber,
  password_special: (d) => d.auth.register.validation.passwordSpecialChar,
  password_mismatch: (d) => d.auth.register.validation.passwordMismatch,
};

function fieldMessages(codes: string[] | undefined, dict: LanguageDictionary): string[] {
  if (!codes) return [];
  return codes.map((code) => VALIDATION_MESSAGES[code]?.(dict) ?? code);
}

function errorMessage(errorCode: AuthErrorCode | undefined, dict: LanguageDictionary): string | null {
  if (!errorCode) return null;
  if (errorCode === "VALIDATION_ERROR") return dict.changePassword.formErrorSummary;
  return dict.changePassword.genericError;
}

export function ChangePasswordForm({ dict }: { dict: LanguageDictionary }) {
  const [state, formAction, isPending] = useActionState(changePasswordAction, INITIAL_AUTH_ACTION_STATE);
  const message = errorMessage(state.errorCode, dict);
  const passwordErrors = fieldMessages(state.fieldErrors?.password, dict);
  const confirmPasswordErrors = fieldMessages(state.fieldErrors?.confirmPassword, dict);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {dict.changePassword.newPasswordLabel}
        </label>
        <PasswordInput
          id="password"
          name="password"
          required
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
        />
        {passwordErrors.map((msg) => (
          <p key={msg} className="mt-1 text-xs text-red-600 dark:text-red-400">
            {msg}
          </p>
        ))}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {dict.changePassword.confirmPasswordLabel}
        </label>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          required
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
        />
        {confirmPasswordErrors.map((msg) => (
          <p key={msg} className="mt-1 text-xs text-red-600 dark:text-red-400">
            {msg}
          </p>
        ))}
      </div>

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
            {dict.changePassword.submitButtonLoading}
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            {dict.changePassword.submitButton}
          </>
        )}
      </button>
    </form>
  );
}
