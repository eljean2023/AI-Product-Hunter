const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });
const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

// Locale is fixed to "en-US" so server and client render the same string regardless of each
// runtime's default locale (toLocaleDateString() picks that up implicitly and causes hydration
// mismatches, e.g. server "10/7/2026" vs client "7/10/2026").
export function formatDate(date: Date): string {
  return DATE_FORMATTER.format(date);
}

export function formatDateTime(date: Date): string {
  return DATE_TIME_FORMATTER.format(date);
}
