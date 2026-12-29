import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { getEnv } from "@/lib/env";

let cachedRedis: Redis | null = null;
let cachedLimiter: Ratelimit | null = null;

// Simple in-memory fallback for local development when Redis env vars are absent.
const localIdempotencyStore = new Map<string, { value: string; expiresAt: number }>();
const localRateHits = new Map<string, number[]>();

export function getRedis(): Redis | null {
  if (cachedRedis) return cachedRedis;

  const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = getEnv();
  if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) return null;

  cachedRedis = new Redis({
    url: UPSTASH_REDIS_REST_URL,
    token: UPSTASH_REDIS_REST_TOKEN,
  });
  return cachedRedis;
}

export async function checkContactRateLimit(
  identifier: string,
): Promise<{ success: boolean; remaining: number }> {
  const redis = getRedis();

  if (redis) {
    if (!cachedLimiter) {
      cachedLimiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, "10 m"),
        prefix: "portfolio:contact:rl",
      });
    }
    const res = await cachedLimiter.limit(identifier);
    return { success: res.success, remaining: res.remaining };
  }

  // In-memory sliding window fallback (5 req / 10 min) for local dev.
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (localRateHits.get(identifier) ?? []).filter(
    (ts) => now - ts < windowMs,
  );
  if (recent.length >= 5) {
    return { success: false, remaining: 0 };
  }
  recent.push(now);
  localRateHits.set(identifier, recent);
  return { success: true, remaining: Math.max(0, 5 - recent.length) };
}

export async function getIdempotencyRecord(key: string): Promise<string | null> {
  const redis = getRedis();
  if (redis) {
    return redis.get<string>(`portfolio:idem:${key}`);
  }
  const entry = localIdempotencyStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    localIdempotencyStore.delete(key);
    return null;
  }
  return entry.value;
}

export async function setIdempotencyRecord(
  key: string,
  value: string,
  ttlSeconds = 86400,
): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.set(`portfolio:idem:${key}`, value, { ex: ttlSeconds });
    return;
  }
  localIdempotencyStore.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}
