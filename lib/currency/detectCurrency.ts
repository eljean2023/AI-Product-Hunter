import { headers } from "next/headers";

// The only currencies this platform is allowed to price a plan in — deliberately all
// 2-decimal currencies, matching the (unchecked) assumption `toMinorUnits` in
// lib/stripe/plans.ts makes (`amount * 100`). Adding a zero-decimal currency (JPY, KRW, VND)
// or a 3-decimal one (BHD, KWD) here would silently mis-price by 100x without also fixing
// that conversion — so extending this list requires deliberately updating both.
export const SUPPORTED_CURRENCIES = new Set(["USD", "MXN", "EUR", "GBP", "CAD"]);

// Countries mapped to the currencies this platform currently supports pricing in. Anything
// not listed here (including any country we haven't configured a SubscriptionPlanPrice for
// yet) falls back to USD — the same behavior as before this feature existed. Extending to a
// new currency only ever means adding a country here and a SubscriptionPlanPrice row in
// Super Admin > Subscriptions > Plans; no other code needs to change.
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  US: "USD",
  MX: "MXN",
  GB: "GBP",
  DE: "EUR",
  FR: "EUR",
  ES: "EUR",
  IT: "EUR",
  PT: "EUR",
  NL: "EUR",
  BE: "EUR",
  IE: "EUR",
  AT: "EUR",
  FI: "EUR",
  GR: "EUR",
  LU: "EUR",
};

export function currencyForCountry(countryCode?: string | null): string {
  if (!countryCode) return "USD";
  return COUNTRY_TO_CURRENCY[countryCode.toUpperCase()] ?? "USD";
}

// `explicit` (an already-known/selected currency, e.g. a `?currency=` query param — untrusted
// user input) wins only if it's one of the currencies this platform actually supports;
// otherwise it's ignored in favor of geo-detection rather than passed through as-is. This is
// also what keeps an arbitrary/malformed `?currency=` value from ever reaching Stripe pricing
// logic. Geo-detection itself reads the request's geo header — only populated on Vercel; any
// other host (including local dev) has no such header and silently falls back to USD, exactly
// matching today's single-currency behavior.
export async function resolveRequestCurrency(explicit?: string | null): Promise<string> {
  if (explicit && SUPPORTED_CURRENCIES.has(explicit.toUpperCase())) {
    return explicit.toUpperCase();
  }
  const hdrs = await headers();
  const country = hdrs.get("x-vercel-ip-country");
  return currencyForCountry(country);
}
