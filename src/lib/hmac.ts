import crypto from "node:crypto";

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
 * Verifies an HMAC-SHA256 header (`t=<unix>,v1=<hex>`) using constant-time
 * comparison and rejects stale timestamps to prevent replay attacks.
 */
export function verifyHmacPayload(
  rawBody: string,
  headerValue: string | null,
  secret: string,
  maxAgeSeconds = 300,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): boolean {
  if (!headerValue) return false;

  const parts = Object.fromEntries(
    headerValue.split(",").map((pair) => {
      const idx = pair.indexOf("=");
      return idx === -1 ? ["", ""] : [pair.slice(0, idx).trim(), pair.slice(idx + 1).trim()];
    }),
  );

  const timestamp = Number(parts.t);
  const signatureHex = parts.v1;

  if (!Number.isFinite(timestamp) || !signatureHex) return false;
  if (Math.abs(nowSeconds - timestamp) > maxAgeSeconds) return false;

  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");

  const sigBuf = Buffer.from(signatureHex, "hex");
  const expBuf = Buffer.from(expectedHex, "hex");

  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}
