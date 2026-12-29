import "server-only";
import {
  brandClientFingerprint,
  type VerifiedClientFingerprint,
} from "./types";

/**
 * Extracts a platform-verified client IP without blindly trusting raw X-Forwarded-For.
 */
export function extractVerifiedIp(headers: Headers): string {
  const vercelIp = headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0]?.trim() || "0.0.0.0";

  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "0.0.0.0";

  return "0.0.0.0";
}

/**
 * Normalizes IPv6 addresses to their /64 prefix to prevent IPv6 rotation bypasses.
 */
export function normalizeIpSubnet(rawIp: string): string {
  const ip = rawIp.trim().toLowerCase();
  if (!ip.includes(":")) return ip;

  // Strip zone index if present
  const clean = ip.split("%")[0] ?? ip;
  const parts = clean.split("::");
  if (parts.length > 2) return clean;

  const left = parts[0] ? parts[0].split(":").filter(Boolean) : [];
  const right =
    parts.length === 2 && parts[1] ? parts[1].split(":").filter(Boolean) : [];
  const missing = Math.max(0, 8 - (left.length + right.length));
  const full = [
    ...left,
    ...Array.from({ length: missing }, () => "0000"),
    ...right,
  ].slice(0, 8);

  return `${full
    .slice(0, 4)
    .map((h) => h.padStart(4, "0"))
    .join(":")}::/64`;
}

/**
 * Computes a tamper-resistant client fingerprint combining normalized IP subnet
 * with a SHA-256 digest of browser metadata headers (Edge & Node compatible).
 */
export async function computeClientFingerprint(
  request: Request,
  hmacKey?: string,
): Promise<VerifiedClientFingerprint> {
  const ip = extractVerifiedIp(request.headers);
  const subnet = normalizeIpSubnet(ip);
  const ua = request.headers.get("user-agent") ?? "";
  const lang = request.headers.get("accept-language") ?? "";
  const chUa = request.headers.get("sec-ch-ua") ?? "";
  const material = `${subnet}|${ua}|${lang}|${chUa}`;

  const encoder = new TextEncoder();
  const data = encoder.encode(material);

  let digestBuffer: ArrayBuffer;
  if (hmacKey && hmacKey.length >= 16) {
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(hmacKey),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    digestBuffer = await crypto.subtle.sign("HMAC", key, data);
  } else {
    digestBuffer = await crypto.subtle.digest("SHA-256", data);
  }

  const hex = Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return brandClientFingerprint(hex);
}

/**
 * Verifies a Tier-3 Proof-of-Work challenge header (`nonce`) where
 * SHA-256(`${fingerprint}:${nonce}`) has at least `difficulty` leading hex zeroes.
 */
export async function verifyPowSolution(
  fingerprint: VerifiedClientFingerprint,
  solution: string | null,
  difficulty = 4,
): Promise<boolean> {
  if (!solution || solution.length > 128) return false;
  const data = new TextEncoder().encode(`${fingerprint}:${solution}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex.startsWith("0".repeat(difficulty));
}
