import { cookies } from "next/headers";
import type { Locale } from "../../utils/languages";
import { LOCALE_COOKIE_NAME } from "./cookie";
import { resolveRequestCurrency } from "../currency/detectCurrency";

const VALID_LOCALES: Locale[] = ["en", "es", "fr"];

export interface InitialLocale {
  locale: Locale;
  // False when there was no locale cookie yet and `locale` was only guessed from geo/currency —
  // callers use this to decide whether to seed the cookie so the guess sticks through
  // registration/login into the (cookie-only, no-geo-guess) dashboard locale in
  // lib/locale/cookie.ts's getLocale().
  wasExplicit: boolean;
}

// For public-facing entry points only (landing page, register, login, password reset) — unlike
// getLocale() (used throughout the authenticated dashboard, which intentionally defaults to
// English when no cookie exists), this derives a sensible first-visit default from the
// visitor's geo-resolved currency so e.g. a Mexican visitor sees Spanish copy next to their MXN
// pricing without first having to find the locale toggle. Once a visitor has an explicit
// cookie (from a previous toggle, here or in the dashboard), that always wins.
export async function resolveInitialLocale(): Promise<InitialLocale> {
  const store = await cookies();
  const cookieValue = store.get(LOCALE_COOKIE_NAME)?.value;
  if (VALID_LOCALES.includes(cookieValue as Locale)) {
    return { locale: cookieValue as Locale, wasExplicit: true };
  }
  const currency = await resolveRequestCurrency(undefined);
  return { locale: currency === "MXN" ? "es" : "en", wasExplicit: false };
}
