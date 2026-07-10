const CURRENCY_SYMBOLS: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", MXN: "MX$" };

// French pricing copy puts the symbol after the amount ("99 $"); English/Spanish put it
// before ("$99") — matches the formatting already used in utils/languages.ts.
export function formatPlanPrice(amount: number, currency: string, locale: "en" | "es" | "fr"): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency;
  const rounded = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return locale === "fr" ? `${rounded} ${symbol}` : `${symbol}${rounded}`;
}
