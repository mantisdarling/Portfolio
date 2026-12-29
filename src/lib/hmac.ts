import "server-only";
import crypto from "node:crypto";
import {
  brandWebhookPayload,
  type VerifiedWebhookPayload,
} from "@/lib/security/types";

export const DEFAULT_MAX_AGE_SECONDS = 180;
export const MAX_FUTURE_SKEW_SECONDS = 30;

/**
 * Creates a hex-encoded HMAC-SHA256 signature over `${timestamp}.${rawBody}`.
 */
export function signHmacPayload(
  rawBody: string,
  secret: string,
  timestamp: number = Math.floor(Date.now() / 1000),
): string {
  const digest = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
  return `t=${timestamp},v1=${digest}`;
}

/**
 * Computes a SHA-256 digest of a webhook signature header for atomic Redis replay locking.
 */
export function computeSignatureDigest(headerValue: string): string {
  return crypto.createHash("sha256").update(headerValue, "utf8").digest("hex");
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const cmpKey = "constant-time-hmac-prehash-key";
  const digestA = crypto.createHmac("sha256", cmpKey).update(a, "utf8").digest();
  const digestB = crypto.createHmac("sha256", cmpKey).update(b, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB) && a.length === b.length;
}

/**
 * Verifies an HMAC-SHA256 header (`t=<unix>,v1=<hex>`) supporting dual-key rotation,
 * pre-hashed constant-time comparison, and strict replay + future-skew bounds.
 */
export function verifyHmacPayload(
  rawBody: string,
  headerValue: string | null,
  secrets: string | readonly string[],
  maxAgeSeconds = DEFAULT_MAX_AGE_SECONDS,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): boolean {
  if (!headerValue) return false;

  const secretList = (Array.isArray(secrets) ? secrets : [secrets]).filter(
    (s): s is string => typeof s === "string" && s.length >= 16,
  );
  if (secretList.length === 0) return false;

  const parts = Object.create(null) as Record<string, string>;
  for (const pair of headerValue.split(",")) {
    const idx = pair.indexOf("=");
    if (idx !== -1) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      if (k === "t" || k === "v1") parts[k] = v;
    }
  }

  const timestamp = Number(parts.t);
  const signatureHex = parts.v1;

  if (!Number.isFinite(timestamp) || !signatureHex) return false;
  if (!/^[a-f0-9]{64}$/i.test(signatureHex)) return false;

  const age = nowSeconds - timestamp;
  if (age > maxAgeSeconds) return false;
  if (timestamp - nowSeconds > MAX_FUTURE_SKEW_SECONDS) return false;

  let matched = false;
  for (const secret of secretList) {
    const expectedHex = crypto
      .createHmac("sha256", secret)
      .update(`${timestamp}.${rawBody}`, "utf8")
      .digest("hex");
    if (constantTimeCompareStrings(signatureHex.toLowerCase(), expectedHex)) {
      matched = true;
    }
  }

  return matched;
}

/**
 * Verifies the webhook signature and returns a branded `VerifiedWebhookPayload` on success.
 */
export function verifyAndBrandWebhookPayload(
  rawBody: string,
  headerValue: string | null,
  secrets: string | readonly string[],
  maxAgeSeconds = DEFAULT_MAX_AGE_SECONDS,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): VerifiedWebhookPayload | null {
  if (!verifyHmacPayload(rawBody, headerValue, secrets, maxAgeSeconds, nowSeconds)) {
    return null;
  }
  return brandWebhookPayload(rawBody);
}
