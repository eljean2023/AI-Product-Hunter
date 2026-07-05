// Base URL used to build Stripe Checkout success/cancel URLs. NEXT_PUBLIC_APP_URL takes
// priority since it's already used client-side elsewhere in the app; APP_URL is a
// server-only fallback for deployments that only set the non-public variable. localhost
// is a dev-only fallback — never rely on it in production.
export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL ?? "http://localhost:3000";
}
