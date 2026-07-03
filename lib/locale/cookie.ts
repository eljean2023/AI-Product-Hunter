import { cookies } from "next/headers";
import type { Locale } from "../../utils/languages";

export const LOCALE_COOKIE_NAME = "locale";

// The dashboard renders as Server Components (they hit Prisma directly), so
// locale can't live in client useState the way the marketing/auth pages do —
// there's nothing to read it from during the server render. A cookie is the
// minimal bridge: the client toggle writes it via a Server Action, then
// revalidates the route so the next server render picks it up.
const VALID_LOCALES: Locale[] = ["en", "es", "fr"];

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE_NAME)?.value;
  return VALID_LOCALES.includes(value as Locale) ? (value as Locale) : "en";
}
