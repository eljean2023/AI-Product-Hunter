// Central list of environment variables this app depends on, used by the startup
// preflight check (instrumentation.ts), /api/health, and error-diagnostics logging so
// all three agree on what's "required" vs "recommended" instead of drifting separately.

export const REQUIRED_ENV_VARS = [
  { name: "DATABASE_URL", why: "Postgres connection string — without it no database feature works." },
  { name: "AUTH_SECRET", why: "Auth.js session encryption secret — required for login/session security in production." },
] as const;

export const RECOMMENDED_ENV_VARS = [
  { name: "RESEND_API_KEY", why: "Without it, emails (password resets, hot-lead/demo-booking alerts) are only logged to the console instead of sent." },
  { name: "FROM_EMAIL", why: "Verified Resend sender address; falls back to ADMIN_EMAIL, which only works for low-volume/dev use." },
  { name: "ADMIN_EMAIL", why: "Receives hot-lead and demo-booking alerts from the public marketing-site intake form." },
  { name: "PAYPAL_CLIENT_ID", why: "Without it, PayPal billing (checkout, plan sync, subscription management) cannot authenticate with PayPal's API." },
  { name: "PAYPAL_CLIENT_SECRET", why: "Paired with PAYPAL_CLIENT_ID for PayPal API authentication." },
  { name: "PAYPAL_WEBHOOK_ID", why: "Without it, /api/webhooks/paypal fails closed and rejects every event — required to verify webhook signatures." },
  { name: "PAYPAL_ENV", why: "Selects sandbox vs live PayPal API base URL; defaults to sandbox if unset." },
  { name: "PAYPAL_PRODUCT_ID", why: "Reuses one PayPal catalog product across restarts instead of creating a new one lazily on first plan sync." },
  { name: "NEXT_PUBLIC_APP_URL", why: "Base URL used to build PayPal checkout return/cancel URLs (APP_URL also works); falls back to http://localhost:3000." },
] as const;

export function getMissingRequiredEnvVars(): string[] {
  return REQUIRED_ENV_VARS.filter((v) => !process.env[v.name]).map((v) => v.name);
}

export function getMissingRecommendedEnvVars(): string[] {
  return RECOMMENDED_ENV_VARS.filter((v) => !process.env[v.name]).map((v) => v.name);
}

export function isDatabaseUrlConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.FROM_EMAIL);
}

export function isAuthSecretConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET);
}
