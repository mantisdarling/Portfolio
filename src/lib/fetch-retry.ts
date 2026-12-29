import "server-only";
import dns from "node:dns/promises";
import net from "node:net";
import { getEnv } from "@/lib/env";
import { brandSafeOutboundUrl, type SafeOutboundUrl } from "@/lib/security/types";

export interface RetryOptions {
  /** Per-attempt timeout in milliseconds. */
  timeoutMs?: number;
  /** Total retry attempts after the initial try. */
  maxRetries?: number;
  /** Base delay in ms for exponential backoff. */
  baseDelayMs?: number;
  /** Maximum backoff cap in ms. */
  maxDelayMs?: number;
  /** Optional custom sleep (useful in unit tests). */
  sleep?: (ms: number) => Promise<void>;
  /** Optional additional allowlisted hostnames for testing. */
  allowedHosts?: readonly string[];
}

export class SsrfBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfBlockedError";
  }
}

const BASE_ALLOWED_HOSTS = new Set([
  "api.resend.com",
  "qstash.upstash.io",
]);

function getAllowedHosts(extra?: readonly string[]): Set<string> {
  const hosts = new Set(BASE_ALLOWED_HOSTS);
  if (extra) {
    for (const h of extra) hosts.add(h.toLowerCase());
  }
  try {
    const env = getEnv();
    for (const rawUrl of [env.UPSTASH_REDIS_REST_URL, env.SITE_URL]) {
      if (rawUrl) {
        hosts.add(new URL(rawUrl).hostname.toLowerCase());
      }
    }
  } catch {
    // Ignore env parse error in isolated unit tests
  }
  return hosts;
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts as [number, number, number, number];
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  if (net.isIPv4(ip)) {
    return isPrivateIpv4(ip);
  }
  if (net.isIPv6(ip)) {
    if (ip === "::1" || ip === "::") return true;
    if (ip.startsWith("::ffff:")) {
      return isPrivateIpv4(ip.slice("::ffff:".length));
    }
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // fc00::/7 ULA
    if (ip.startsWith("fe8") || ip.startsWith("fe9") || ip.startsWith("fea") || ip.startsWith("feb")) {
      return true; // fe80::/10 link-local
    }
    if (ip.startsWith("ff")) return true; // ff00::/8 multicast
    return false;
  }
  return true;
}

/**
 * Validates an outbound URL against HTTPS-only, domain allowlist, and
 * private/metadata CIDR blocks (pre-connecting DNS check).
 */
export async function validateOutboundUrl(
  url: string | URL,
  extraAllowedHosts?: readonly string[],
): Promise<SafeOutboundUrl> {
  const parsed = typeof url === "string" ? new URL(url) : new URL(url.toString());

  if (parsed.protocol !== "https:") {
    throw new SsrfBlockedError(`Blocked non-HTTPS protocol: ${parsed.protocol}`);
  }

  const hostname = parsed.hostname.toLowerCase();
  if (hostname === "localhost" || net.isIP(hostname) !== 0) {
    if (hostname === "localhost" || isBlockedIpAddress(hostname)) {
      throw new SsrfBlockedError(`Blocked private/loopback host: ${hostname}`);
    }
  }

  const allowlist = getAllowedHosts(extraAllowedHosts);
  if (!allowlist.has(hostname)) {
    throw new SsrfBlockedError(`Host not in egress allowlist: ${hostname}`);
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (records.length === 0) {
      throw new SsrfBlockedError(`DNS resolution returned no records for ${hostname}`);
    }
    for (const rec of records) {
      if (isBlockedIpAddress(rec.address)) {
        throw new SsrfBlockedError(
          `Blocked private/metadata DNS resolution (${rec.address}) for ${hostname}`,
        );
      }
    }
  } catch (err) {
    if (err instanceof SsrfBlockedError) throw err;
    throw new SsrfBlockedError(`DNS lookup failed for ${hostname}`);
  }

  return brandSafeOutboundUrl(parsed);
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function isRetryableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

function backoffWithJitter(
  attempt: number,
  baseDelayMs: number,
  maxDelayMs: number,
): number {
  const exp = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
  const jitter = Math.random() * (exp * 0.35);
  return Math.round(exp + jitter);
}

/**
 * Hardened outbound fetch wrapper enforcing HTTPS, egress allowlist,
 * DNS private-CIDR blocking, `redirect: "error"`, and a 5000ms AbortSignal timeout.
 */
export async function safeFetch(
  safeUrl: SafeOutboundUrl,
  init: RequestInit = {},
  timeoutMs = 5000,
): Promise<Response> {
  const signal = init.signal
    ? AbortSignal.any([init.signal, AbortSignal.timeout(timeoutMs)])
    : AbortSignal.timeout(timeoutMs);

  return fetch(safeUrl, {
    ...init,
    redirect: "error",
    signal,
  });
}

/**
 * Wraps `safeFetch` with SSRF validation and exponential backoff + jitter
 * for transient network failures, 429 rate limits, and 5xx responses.
 */
export async function fetchWithRetry(
  url: string | URL,
  init: RequestInit = {},
  options: RetryOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 5000;
  const maxRetries = options.maxRetries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 250;
  const maxDelayMs = options.maxDelayMs ?? 3000;
  const sleep = options.sleep ?? defaultSleep;

  const safeUrl = await validateOutboundUrl(url, options.allowedHosts);
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await safeFetch(safeUrl, init, timeoutMs);

      if (
        response.ok ||
        !isRetryableStatus(response.status) ||
        attempt === maxRetries
      ) {
        return response;
      }

      lastError = new Error(`Transient HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
      if (attempt === maxRetries) {
        throw error;
      }
    }

    await sleep(backoffWithJitter(attempt, baseDelayMs, maxDelayMs));
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Request failed after retries");
}
