// Thin REST wrapper around the PayPal v1/v2 APIs used for billing (Products, Plans,
// Subscriptions, Webhooks). No PayPal SDK dependency — fetch + OAuth2 client-credentials
// keeps this in line with the rest of the app's lightweight, dependency-light integrations
// and gives full control over webhook signature verification (see webhookVerify.ts).

const SANDBOX_BASE_URL = "https://api-m.sandbox.paypal.com";
const LIVE_BASE_URL = "https://api-m.paypal.com";

export function getPayPalBaseUrl(): string {
  const env = process.env.PAYPAL_ENV ?? process.env.PAYPAL_ENVIRONMENT;
  return env === "live" ? LIVE_BASE_URL : SANDBOX_BASE_URL;
}

// Base URL used to build PayPal checkout return/cancel URLs. NEXT_PUBLIC_APP_URL takes
// priority since it's already used client-side elsewhere in the app; APP_URL is a
// server-only fallback for deployments that only set the non-public variable. localhost
// is a dev-only fallback — never rely on it in production.
export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL ?? "http://localhost:3000";
}

export class PayPalApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(message);
    this.name = "PayPalApiError";
  }
}

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;

function requireCredentials(): { clientId: string; clientSecret: string } {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET are not configured.");
  }
  return { clientId, clientSecret };
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.accessToken;
  }

  const { clientId, clientSecret } = requireCredentials();
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body?.access_token) {
    throw new PayPalApiError("Failed to obtain PayPal access token", response.status, body);
  }

  // Refresh a little early so we never use a token that expires mid-request.
  cachedToken = {
    accessToken: body.access_token,
    expiresAt: Date.now() + (body.expires_in - 60) * 1000,
  };
  return cachedToken.accessToken;
}

export async function paypalFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const accessToken = await getAccessToken();
  const response = await fetch(`${getPayPalBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new PayPalApiError(`PayPal API error on ${path}`, response.status, body);
  }
  return body as T;
}
