"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, TriangleAlert, UserPlus } from "lucide-react";
import { acceptInviteAction } from "../actions";
import { INITIAL_AUTH_ACTION_STATE, type AuthErrorCode } from "../../auth-state";
import { getDictionary, type Locale } from "../../../../utils/languages";
import { LocaleToggle } from "../../../../components/locale-toggle";
import { usePublicLocale } from "../../../../lib/locale/usePublicLocale";
import { PasswordInput } from "../../../../components/ui/password-input";

const VALIDATION_MESSAGES: Record<string, (dict: ReturnType<typeof getDictionary>) => string> = {
  name_required: (d) => d.auth.register.validation.nameRequired,
  password_min: (d) => d.auth.register.validation.passwordMinLength,
  password_uppercase: (d) => d.auth.register.validation.passwordUppercase,
  password_lowercase: (d) => d.auth.register.validation.passwordLowercase,
  password_number: (d) => d.auth.register.validation.passwordNumber,
  password_special: (d) => d.auth.register.validation.passwordSpecialChar,
  password_mismatch: (d) => d.auth.register.validation.passwordMismatch,
};

function fieldMessages(codes: string[] | undefined, dict: ReturnType<typeof getDictionary>): string[] {
  if (!codes) return [];
  return codes.map((code) => VALIDATION_MESSAGES[code]?.(dict) ?? code);
}

function errorMessage(errorCode: AuthErrorCode | undefined, dict: ReturnType<typeof getDictionary>): string | null {
  if (!errorCode) return null;
  const { acceptInvite } = dict.auth;
  if (errorCode === "INVALID_TOKEN") return acceptInvite.invalidTokenError;
  if (errorCode === "SEAT_LIMIT_REACHED") return acceptInvite.seatLimitError;
  if (errorCode === "EMAIL_TAKEN") return acceptInvite.emailTakenError;
  if (errorCode === "RATE_LIMITED") return dict.auth.rateLimitedError;
  if (errorCode === "VALIDATION_ERROR") return dict.auth.register.formErrorSummary;
  return acceptInvite.genericError;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100";

export function AcceptInviteForm({
  token,
  email,
  companyName,
  initialLocale,
  wasExplicitLocale,
}: {
  token: string;
  email: string | null;
  companyName: string | null;
  initialLocale: Locale;
  wasExplicitLocale: boolean;
}) {
  const [locale, setLocale] = usePublicLocale(initialLocale, wasExplicitLocale);
  const dict = getDictionary(locale);
  const { acceptInvite } = dict.auth;
  const [state, formAction, isPending] = useActionState(acceptInviteAction, INITIAL_AUTH_ACTION_STATE);
  const message = errorMessage(state.errorCode, dict) ?? (!email ? acceptInvite.invalidTokenError : null);

  const nameErrors = fieldMessages(state.fieldErrors?.name, dict);
  const passwordErrors = fieldMessages(state.fieldErrors?.password, dict);
  const confirmPasswordErrors = fieldMessages(state.fieldErrors?.confirmPassword, dict);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{acceptInvite.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {companyName ? `${acceptInvite.subtitle} (${companyName})` : acceptInvite.subtitle}
          </p>
        </div>
        <LocaleToggle locale={locale} onChange={setLocale} />
      </div>

      {email ? (
        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="token" value={token} />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">{acceptInvite.emailLabel}</label>
            <input type="email" value={email} disabled className={`${INPUT_CLASS} cursor-not-allowed opacity-70`} />
          </div>

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {acceptInvite.nameLabel}
            </label>
            <input id="name" name="name" type="text" required className={INPUT_CLASS} />
            {nameErrors.length > 0 && (
              <ul className="mt-1.5 space-y-0.5 text-xs text-red-600 dark:text-red-400">
                {nameErrors.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {acceptInvite.passwordLabel}
            </label>
            <PasswordInput
              id="password"
              name="password"
              showLabel={dict.auth.register.showPasswordLabel}
              hideLabel={dict.auth.register.hidePasswordLabel}
              className={INPUT_CLASS}
            />
            {passwordErrors.length > 0 && (
              <ul className="mt-1.5 space-y-0.5 text-xs text-red-600 dark:text-red-400">
                {passwordErrors.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              {acceptInvite.confirmPasswordLabel}
            </label>
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              showLabel={dict.auth.register.showPasswordLabel}
              hideLabel={dict.auth.register.hidePasswordLabel}
              className={INPUT_CLASS}
            />
            {confirmPasswordErrors.length > 0 && (
              <ul className="mt-1.5 space-y-0.5 text-xs text-red-600 dark:text-red-400">
                {confirmPasswordErrors.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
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
                {acceptInvite.submitButtonLoading}
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                {acceptInvite.submitButton}
              </>
            )}
          </button>
        </form>
      ) : (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <p className="text-center text-sm">
        <Link href="/login" className="text-emerald-600 hover:text-emerald-600 dark:text-emerald-300 dark:hover:text-emerald-200">
          {acceptInvite.backToLoginLink}
        </Link>
      </p>
    </div>
  );
}
