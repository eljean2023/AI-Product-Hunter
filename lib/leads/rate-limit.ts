import { NextRequest } from "next/server";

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

export function checkRateLimit(ip: string, now = Date.now()): RateLimitResult {
  if (buckets.size > MAX_TRACKED_IPS) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }

  const bucket = buckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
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
export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "unknown";
}
