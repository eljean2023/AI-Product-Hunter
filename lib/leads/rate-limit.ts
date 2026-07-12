// In-memory fixed-window limiter. Good enough for a single-instance/warm-serverless
// deployment; it does not share state across processes, so a multi-instance deployment
// behind a load balancer only gets this limit applied per-instance. Swap for a shared
// store (Redis, etc.) if that gap matters before it's needed here.
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_TRACKED_IPS = 10_000;

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

// `key` is an opaque bucket identifier, not necessarily a bare IP — callers guarding more
// than one action (e.g. login vs. register vs. forgot-password) should namespace it, like
// `login:${ip}`, so a burst on one action doesn't also lock the caller out of the others.
export function checkRateLimit(key: string, now = Date.now()): RateLimitResult {
  if (buckets.size > MAX_TRACKED_IPS) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }

  if (bucket.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  bucket.count += 1;
  return { allowed: true };
}

// x-forwarded-for is attacker-controllable in general, but behind a real reverse proxy
// (Vercel, nginx, etc.) the platform sets/overwrites it with the true client IP as the
// first entry — good enough for "basic" abuse throttling, not for security-critical auth.
// Takes a plain Headers-like object (rather than NextRequest) so it works equally from a
// route handler (`getClientIp(request.headers)`) and from a Server Action, which has no
// NextRequest to read but can get the same headers via `getClientIp(await headers())`.
export function getClientIp(headers: Pick<Headers, "get">): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}
