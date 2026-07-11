import { cookies, headers } from "next/headers";
import type { Locale } from "../../utils/languages";
import { SUPPORTED_LOCALES } from "../../utils/languages";
import { LOCALE_COOKIE_NAME } from "./cookie";
import { resolveRequestCurrency } from "../currency/detectCurrency";
import { matchLocaleFromAcceptLanguage } from "./matchAcceptLanguage";

export interface InitialLocale {
  locale: Locale;
  // False when there was no locale cookie yet and `locale` was only guessed (from the
  // browser's Accept-Language header, or failing that geo/currency) — callers use this to
  // decide whether to seed the cookie so the guess sticks through registration/login into the
  // (cookie-only, no-geo-guess) dashboard locale in lib/locale/cookie.ts's getLocale().
  wasExplicit: boolean;
}

// For public-facing entry points only (landing page, register, login, password reset) — unlike
// getLocale() (used throughout the authenticated dashboard, which intentionally defaults to
// English when no cookie exists), this derives a sensible first-visit default so a new visitor
// sees the site in their own language without first having to find the locale toggle. Priority:
// 1) an explicit cookie (from a previous toggle, here or in the dashboard) always wins, 2) the
// browser's Accept-Language header (the actual language the visitor's browser is set to), 3)
// the pre-existing geo-resolved-currency guess (e.g. Mexican visitors default to Spanish next
// to their MXN pricing) as a last resort when Accept-Language is missing or unsupported.
export async function resolveInitialLocale(): Promise<InitialLocale> {
  const store = await cookies();
  const cookieValue = store.get(LOCALE_COOKIE_NAME)?.value;
  if (SUPPORTED_LOCALES.includes(cookieValue as Locale)) {
    return { locale: cookieValue as Locale, wasExplicit: true };
  }

  const hdrs = await headers();
  const browserLocale = matchLocaleFromAcceptLanguage(hdrs.get("accept-language"));
  if (browserLocale) {
    return { locale: browserLocale, wasExplicit: false };
  }

  const currency = await resolveRequestCurrency(undefined);
  return { locale: currency === "MXN" ? "es" : "en", wasExplicit: false };
}
