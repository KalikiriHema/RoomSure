import { NextResponse } from "next/server";

interface RateLimitEntry {
  timestamps: number[];
}

const store = new Map<string, RateLimitEntry>();
const MAX_KEYS = 5000;

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/**
 * Sliding-window rate limiter. Returns a 429 NextResponse if exceeded, or null if allowed.
 */
export function checkRateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions
): NextResponse | null {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (!store.has(key) && store.size >= MAX_KEYS) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }

  const entry = store.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= limit) {
    const oldestInWindow = entry.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));
    store.set(key, entry);
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

  entry.timestamps.push(now);
  store.set(key, entry);
  return null;
}
