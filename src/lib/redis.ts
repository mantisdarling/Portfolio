import "server-only";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { getEnv } from "@/lib/env";
import type { VerifiedClientFingerprint } from "@/lib/security/types";

const REDIS_TIMEOUT_MS = 1500;
const GLOBAL_VELOCITY_LIMIT_PER_MIN = 60;
const STRIKE_BAN_THRESHOLD = 3;
const QUARANTINE_TTL_SECONDS = 86400;

let cachedRedis: Redis | null = null;
let cachedLimiter: Ratelimit | null = null;

// In-memory fallbacks for local development / unit tests when Redis is unset.
const localIdempotencyStore = new Map<
  string,
  { value: string; expiresAt: number }
>();
const localRateHits = new Map<string, number[]>();
const localQuarantineStore = new Map<
  string,
  { reason: string; expiresAt: number }
>();
const localStrikeStore = new Map<string, { count: number; expiresAt: number }>();
const localReplayNonces = new Map<string, number>();
let localGlobalHits: number[] = [];

async function withTimeout<T>(
  promise: Promise<T>,
  ms = REDIS_TIMEOUT_MS,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Redis operation timed out")),
          ms,
        );
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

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

/**
 * Tier-2 Quarantine Check: returns true if the fingerprint is banned (or fails closed on Redis timeout).
 */
export async function isFingerprintQuarantined(
  fp: VerifiedClientFingerprint,
): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    try {
      const val = await withTimeout(redis.get<string>(`ban:fp:${fp}`));
      return val !== null;
    } catch {
      // Fail-closed on security check
      return true;
    }
  }

  const entry = localQuarantineStore.get(fp);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    localQuarantineStore.delete(fp);
    return false;
  }
  return true;
}

/**
 * Tier-2 Quarantine Ban: places a fingerprint into a 24-hour Edge Quarantine ban.
 */
export async function quarantineFingerprint(
  fp: VerifiedClientFingerprint,
  reason: string,
  ttlSeconds = QUARANTINE_TTL_SECONDS,
): Promise<void> {
  const redis = getRedis();
  if (redis) {
    try {
      await withTimeout(
        redis.set(`ban:fp:${fp}`, reason, { ex: ttlSeconds }),
      );
      return;
    } catch {
      // Fall through to local store if Redis write fails
    }
  }

  localQuarantineStore.set(fp, {
    reason,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

/**
 * Records a security strike for a fingerprint and automatically upgrades to a
 * 24-hour Tier-2 quarantine ban once the threshold is reached.
 */
export async function recordSecurityStrike(
  fp: VerifiedClientFingerprint,
  reason: string,
): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    try {
      const count = await withTimeout(redis.incr(`strikes:fp:${fp}`));
      if (count === 1) {
        await withTimeout(redis.expire(`strikes:fp:${fp}`, 3600));
      }
      if (count >= STRIKE_BAN_THRESHOLD) {
        await quarantineFingerprint(fp, reason);
        return true;
      }
      return false;
    } catch {
      return true;
    }
  }

  const now = Date.now();
  const current = localStrikeStore.get(fp);
  const nextCount =
    current && now < current.expiresAt ? current.count + 1 : 1;
  localStrikeStore.set(fp, { count: nextCount, expiresAt: now + 3600 * 1000 });
  if (nextCount >= STRIKE_BAN_THRESHOLD) {
    await quarantineFingerprint(fp, reason);
    return true;
  }
  return false;
}

/**
 * Tier-3 Global Circuit Breaker: detects distributed velocity spikes across all clients.
 */
export async function isGlobalCircuitBreakerActive(): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    try {
      const count = await withTimeout(redis.incr("portfolio:global:vel:1m"));
      if (count === 1) {
        await withTimeout(redis.expire("portfolio:global:vel:1m", 60));
      }
      return count > GLOBAL_VELOCITY_LIMIT_PER_MIN;
    } catch {
      // Fail-closed: require PoW if Redis stalls
      return true;
    }
  }

  const now = Date.now();
  localGlobalHits = localGlobalHits.filter((ts) => now - ts < 60_000);
  localGlobalHits.push(now);
  return localGlobalHits.length > GLOBAL_VELOCITY_LIMIT_PER_MIN;
}

/**
 * Tier-1 Sliding-Window Rate Limit (5 req / 10 min) keyed by VerifiedClientFingerprint.
 * Fails closed on Redis error/timeout.
 */
export async function checkContactRateLimit(
  fp: VerifiedClientFingerprint,
): Promise<{ success: boolean; remaining: number; resetSeconds: number }> {
  const redis = getRedis();

  if (redis) {
    try {
      if (!cachedLimiter) {
        cachedLimiter = new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(5, "10 m"),
          prefix: "portfolio:contact:rl",
        });
      }
      const res = await withTimeout(cachedLimiter.limit(fp));
      const resetSeconds = Math.max(
        1,
        Math.ceil((res.reset - Date.now()) / 1000),
      );
      if (!res.success) {
        await recordSecurityStrike(fp, "rate-limit-exceeded");
      }
      return { success: res.success, remaining: res.remaining, resetSeconds };
    } catch {
      // Fail-closed on security check
      return { success: false, remaining: 0, resetSeconds: 60 };
    }
  }

  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (localRateHits.get(fp) ?? []).filter(
    (ts) => now - ts < windowMs,
  );
  if (recent.length >= 5) {
    await recordSecurityStrike(fp, "rate-limit-exceeded");
    return { success: false, remaining: 0, resetSeconds: 600 };
  }
  recent.push(now);
  localRateHits.set(fp, recent);
  return {
    success: true,
    remaining: Math.max(0, 5 - recent.length),
    resetSeconds: 600,
  };
}

/**
 * Atomic 300-second replay nonce lock (`SET NX EX`) for webhook signatures.
 * Returns `true` if the nonce was newly acquired, `false` if already replayed.
 */
export async function acquireReplayNonce(
  nonceDigest: string,
  ttlSeconds = 300,
): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    try {
      const res = await withTimeout(
        redis.set(`webhook:nonce:${nonceDigest}`, "1", {
          nx: true,
          ex: ttlSeconds,
        }),
      );
      return res === "OK";
    } catch {
      // Fail-closed against replay attacks
      return false;
    }
  }

  const now = Date.now();
  const existingExp = localReplayNonces.get(nonceDigest);
  if (existingExp && now < existingExp) {
    return false;
  }
  localReplayNonces.set(nonceDigest, now + ttlSeconds * 1000);
  return true;
}

export async function getIdempotencyRecord(key: string): Promise<string | null> {
  const redis = getRedis();
  if (redis) {
    try {
      return await withTimeout(redis.get<string>(`portfolio:idem:${key}`));
    } catch {
      return null;
    }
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
    try {
      await withTimeout(
        redis.set(`portfolio:idem:${key}`, value, { ex: ttlSeconds }),
      );
      return;
    } catch {
      return;
    }
  }
  localIdempotencyStore.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}
