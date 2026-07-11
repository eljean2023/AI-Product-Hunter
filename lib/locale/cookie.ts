import { cookies, headers } from "next/headers";
import type { Locale } from "../../utils/languages";
import { SUPPORTED_LOCALES } from "../../utils/languages";
import { matchLocaleFromAcceptLanguage } from "./matchAcceptLanguage";

export const LOCALE_COOKIE_NAME = "locale";

// The dashboard renders as Server Components (they hit Prisma directly), so
// locale can't live in client useState the way the marketing/auth pages do —
// there's nothing to read it from during the server render. A cookie is the
// minimal bridge: the client toggle writes it via a Server Action, then
// revalidates the route so the next server render picks it up.
//
// When no cookie exists yet (e.g. a visitor lands directly on an authenticated route without
// passing through the public pages that seed the cookie via resolveInitialLocale/
// usePublicLocale), fall back to the browser's Accept-Language header before defaulting to
// English. This mirrors resolveInitialLocale's browser-language detection but never writes the
// cookie itself — same as this function's pre-existing behavior — so it's re-derived per
// request until an explicit toggle or a public-page visit persists a real preference.
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE_NAME)?.value;
  if (SUPPORTED_LOCALES.includes(value as Locale)) {
    return value as Locale;
  }

  const hdrs = await headers();
  const browserLocale = matchLocaleFromAcceptLanguage(hdrs.get("accept-language"));
  return browserLocale ?? "en";
}
