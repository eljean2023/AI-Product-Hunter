// Shared by every page that displays a localized plan price (marketing pricing section,
// dashboard billing page) so the "which currency row matches the visitor's currency" lookup
// has one definition instead of a copy per page that can drift out of sync.
export function findLocalizedPrice<T extends { currency: string }>(
  prices: T[],
  currency: string | null | undefined,
): T | undefined {
  if (!currency) return undefined;
  const target = currency.toUpperCase();
  return prices.find((p) => p.currency.toUpperCase() === target);
}
