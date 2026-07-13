"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, TriangleAlert, UserPlus } from "lucide-react";
import { registerAction } from "../actions";
import { INITIAL_AUTH_ACTION_STATE, type AuthErrorCode } from "../auth-state";
import { getDictionary, type Locale } from "../../../utils/languages";
import { LocaleToggle } from "../../../components/locale-toggle";
import { PlanPicker, type PlanPickerPlan } from "../../../components/billing/plan-picker";
import { usePublicLocale } from "../../../lib/locale/usePublicLocale";
import { PasswordInput } from "../../../components/ui/password-input";

const FIELD_ORDER = ["name", "email", "companyName", "password", "confirmPassword"] as const;
type RegisterField = (typeof FIELD_ORDER)[number];

// Maps the stable message codes produced by lib/validation/auth.schemas.ts to the active
// locale's display text, so the validation rules stay defined in one place while every
// language keeps its own wording.
const VALIDATION_MESSAGES: Record<string, (dict: ReturnType<typeof getDictionary>) => string> = {
  name_required: (d) => d.auth.register.validation.nameRequired,
  email_required: (d) => d.auth.register.validation.emailRequired,
  email_invalid: (d) => d.auth.register.validation.emailInvalid,
  company_required: (d) => d.auth.register.validation.companyRequired,
  password_min: (d) => d.auth.register.validation.passwordMinLength,
  password_uppercase: (d) => d.auth.register.validation.passwordUppercase,
  password_lowercase: (d) => d.auth.register.validation.passwordLowercase,
  password_number: (d) => d.auth.register.validation.passwordNumber,
  password_special: (d) => d.auth.register.validation.passwordSpecialChar,
  password_mismatch: (d) => d.auth.register.validation.passwordMismatch,
};

function fieldMessages(
  codes: string[] | undefined,
  dict: ReturnType<typeof getDictionary>,
): string[] {
  if (!codes) return [];
  return codes.map((code) => VALIDATION_MESSAGES[code]?.(dict) ?? code);
}

function errorMessage(errorCode: AuthErrorCode | undefined, dict: ReturnType<typeof getDictionary>): string | null {
  if (!errorCode) return null;
  if (errorCode === "EMAIL_TAKEN") return dict.auth.register.emailTakenError;
  if (errorCode === "VALIDATION_ERROR") return dict.auth.register.formErrorSummary;
  if (errorCode === "RATE_LIMITED") return dict.auth.rateLimitedError;
  return dict.auth.register.genericError;
}

const INPUT_CLASS =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 focus:ring-1 dark:bg-slate-950/60 dark:text-slate-100";
const INPUT_VALID_CLASS = "border-slate-300 focus:border-emerald-500/50 focus:ring-emerald-500/30 dark:border-slate-800";
const INPUT_INVALID_CLASS = "border-red-400 focus:border-red-500/50 focus:ring-red-500/30 dark:border-red-500/60";

function FieldErrors({ id, messages }: { id: string; messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <ul id={id} className="mt-1.5 space-y-0.5 text-xs text-red-600 dark:text-red-400">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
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
  // Set via useEffect (never during the initial/SSR render) so the value is always read on the
  // real browser, not the server process — Intl.DateTimeFormat().resolvedOptions().timeZone
  // would otherwise report the SERVER's timezone during server-side rendering. Empty string
  // (falls back to UTC server-side in registerAction) covers the sliver of time before mount.
  const [timezone, setTimezone] = useState("");
  useEffect(() => {
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  const fieldRefs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    companyName: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    confirmPassword: useRef<HTMLInputElement>(null),
  };

  // Fires only when the server action returns a new state (i.e. after a real submission),
  // not on every keystroke, since the inputs below are uncontrolled.
  useEffect(() => {
    const firstInvalidField = FIELD_ORDER.find((field) => state.fieldErrors?.[field]?.length);
    if (!firstInvalidField) return;
    const el = fieldRefs[firstInvalidField].current;
    el?.focus();
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const nameErrors = fieldMessages(state.fieldErrors?.name, dict);
  const emailErrors = fieldMessages(state.fieldErrors?.email, dict);
  const companyNameErrors = fieldMessages(state.fieldErrors?.companyName, dict);
  const passwordErrors = fieldMessages(state.fieldErrors?.password, dict);
  const confirmPasswordErrors = fieldMessages(state.fieldErrors?.confirmPassword, dict);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{dict.auth.register.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.auth.register.subtitle}</p>
        </div>
        <LocaleToggle locale={locale} onChange={setLocale} />
      </div>

      <form action={formAction} className="space-y-4" noValidate>
        {plan && <input type="hidden" name="plan" value={plan} />}
        <input type="hidden" name="currency" value={currency} />
        {/* Read once, client-side, where Intl always knows the real timezone — the server has
            no way to infer this on its own. Sets Company.timezone at registration; the admin
            can correct it later in Settings if the browser's detection is ever wrong. */}
        <input type="hidden" name="timezone" value={timezone} />
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.nameLabel}
          </label>
          <input
            id="name"
            name="name"
            type="text"
            ref={fieldRefs.name}
            defaultValue={state.values?.name ?? ""}
            aria-invalid={nameErrors.length > 0}
            aria-describedby={nameErrors.length > 0 ? "name-error" : undefined}
            className={`${INPUT_CLASS} ${nameErrors.length > 0 ? INPUT_INVALID_CLASS : INPUT_VALID_CLASS}`}
          />
          <FieldErrors id="name-error" messages={nameErrors} />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.emailLabel}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            ref={fieldRefs.email}
            defaultValue={state.values?.email ?? ""}
            aria-invalid={emailErrors.length > 0}
            aria-describedby={emailErrors.length > 0 ? "email-error" : undefined}
            className={`${INPUT_CLASS} ${emailErrors.length > 0 ? INPUT_INVALID_CLASS : INPUT_VALID_CLASS}`}
          />
          <FieldErrors id="email-error" messages={emailErrors} />
        </div>

        <div>
          <label htmlFor="companyName" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.companyNameLabel}
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            ref={fieldRefs.companyName}
            defaultValue={state.values?.companyName ?? ""}
            aria-invalid={companyNameErrors.length > 0}
            aria-describedby={companyNameErrors.length > 0 ? "companyName-error" : undefined}
            className={`${INPUT_CLASS} ${companyNameErrors.length > 0 ? INPUT_INVALID_CLASS : INPUT_VALID_CLASS}`}
          />
          <FieldErrors id="companyName-error" messages={companyNameErrors} />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.passwordLabel}
          </label>
          <PasswordInput
            id="password"
            name="password"
            ref={fieldRefs.password}
            aria-invalid={passwordErrors.length > 0}
            aria-describedby={passwordErrors.length > 0 ? "password-error" : undefined}
            showLabel={dict.auth.register.showPasswordLabel}
            hideLabel={dict.auth.register.hidePasswordLabel}
            className={`${INPUT_CLASS} ${passwordErrors.length > 0 ? INPUT_INVALID_CLASS : INPUT_VALID_CLASS}`}
          />
          <FieldErrors id="password-error" messages={passwordErrors} />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            {dict.auth.register.confirmPasswordLabel}
          </label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            ref={fieldRefs.confirmPassword}
            aria-invalid={confirmPasswordErrors.length > 0}
            aria-describedby={confirmPasswordErrors.length > 0 ? "confirmPassword-error" : undefined}
            showLabel={dict.auth.register.showPasswordLabel}
            hideLabel={dict.auth.register.hidePasswordLabel}
            className={`${INPUT_CLASS} ${confirmPasswordErrors.length > 0 ? INPUT_INVALID_CLASS : INPUT_VALID_CLASS}`}
          />
          <FieldErrors id="confirmPassword-error" messages={confirmPasswordErrors} />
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
