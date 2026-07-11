import type { Locale } from "../../utils/languages";
import { SUPPORTED_LOCALES } from "../../utils/languages";

// Parses a raw `Accept-Language` header (e.g. "es-MX,es;q=0.9,en;q=0.8") into the closest
// locale we support, honoring the browser's stated preference order (q-values). Only the
// primary subtag (e.g. "es" from "es-MX" or "es-ES") is matched, since our dictionaries in
// utils/languages.ts aren't region-specific. Returns null when nothing in the header matches
// en/es/fr, so callers can fall back to their own default instead of silently guessing English.
export function matchLocaleFromAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;

  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, qPart] = part.trim().split(";q=");
      const q = qPart ? parseFloat(qPart) : 1;
      return { primary: tag.trim().split("-")[0].toLowerCase(), q: Number.isNaN(q) ? 1 : q };
    })
    .sort((a, b) => b.q - a.q);

  for (const { primary } of ranked) {
    if (SUPPORTED_LOCALES.includes(primary as Locale)) {
      return primary as Locale;
    }
  }
  return null;
}
