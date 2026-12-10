/**
 * Lightweight in-memory sliding-window rate limiter for API routes.
 * Provides burst protection per warm server instance with zero external dependencies.
 */

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 2000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  nowMs = Date.now()
): RateLimitResult {
  const cutoff = nowMs - windowMs;
  const existing = buckets.get(key);
  const fresh = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (fresh.length >= limit) {
    const oldest = fresh[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    buckets.set(key, { timestamps: fresh });
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  fresh.push(nowMs);
  buckets.set(key, { timestamps: fresh });

  // Prevent unbounded memory growth under high cardinality
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, v] of buckets.entries()) {
      const kept = v.timestamps.filter((ts) => ts > cutoff);
      if (kept.length === 0) {
        buckets.delete(k);
      } else {
        buckets.set(k, { timestamps: kept });
      }
      if (buckets.size <= MAX_BUCKETS / 2) break;
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - fresh.length),
    retryAfterSec: 0,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function resetRateLimitStoreForTests(): void {
  buckets.clear();
}
