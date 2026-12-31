import { NextResponse, type NextRequest } from "next/server";
import { computeClientFingerprint } from "@/lib/security/fingerprint";

const ALLOWED_EXACT_HOSTS = new Set([
  "mantisdarling.in",
  "www.mantisdarling.in",
  "localhost",
  "127.0.0.1",
]);

const UNTRUSTED_INTERNAL_HEADERS = [
  "x-middleware-subrequest",
  "x-forwarded-host",
  "x-invoke-path",
  "x-invoke-query",
  "x-nextjs-data",
];

const CANARY_PATHS = [
  "/.env",
  "/.git/config",
  "/wp-admin",
  "/phpinfo.php",
  "/actuator/env",
  "/api/admin/debug",
  "/api/v1/users/export",
  "/graphql",
];

// Process-local fallback quarantine cache when Redis REST is not configured.
const edgeQuarantineCache = new Map<string, number>();

function isAllowedHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const hostname = hostHeader.split(":")[0]?.trim().toLowerCase() ?? "";
  if (ALLOWED_EXACT_HOSTS.has(hostname)) return true;
  return hostname.endsWith(".vercel.app") && hostname.length > ".vercel.app".length;
}

function isCanaryPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return CANARY_PATHS.some(
    (canary) => lower === canary || lower.startsWith(`${canary}/`),
  );
}

function isMethodAllowed(pathname: string, method: string): boolean {
  const upper = method.toUpperCase();
  if (pathname === "/api/contact" || pathname === "/api/webhooks/qstash") {
    return upper === "POST";
  }
  if (pathname.startsWith("/api/")) {
    return upper === "GET" || upper === "POST";
  }
  return upper === "GET" || upper === "HEAD";
}

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function buildCsp(nonce: string, hostname: string): string {
  // React's dev diagnostics need eval. Restrict it to loopback development.
  const devTools = process.env.NODE_ENV === "development" &&
    (hostname === "127.0.0.1" || hostname === "localhost") ? " 'unsafe-eval'" : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${devTools}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self'",
    "connect-src 'self' https://vercel-insights.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

async function checkEdgeBan(fp: string): Promise<boolean> {
  const exp = edgeQuarantineCache.get(fp);
  if (exp && Date.now() < exp) return true;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return false;

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/get/ban:fp:${fp}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(1200),
    });
    if (!res.ok) return true;
    const data = (await res.json()) as { result?: string | null };
    return data.result !== null && data.result !== undefined;
  } catch {
    return true;
  }
}

async function banEdgeFingerprint(fp: string, reason: string): Promise<void> {
  edgeQuarantineCache.set(fp, Date.now() + 86400 * 1000);

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return;

  try {
    await fetch(
      `${url.replace(/\/$/, "")}/set/ban:fp:${fp}/${encodeURIComponent(reason)}?EX=86400`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(1200),
      },
    );
  } catch {
    // Ignore transient telemetry failure in Edge
  }
}

export async function proxy(request: NextRequest) {
  // 1. Strict Host header allowlisting
  if (!isAllowedHost(request.headers.get("host"))) {
    return new NextResponse("Misdirected Request", { status: 421 });
  }

  // 2. Strip untrusted internal / smuggling headers
  const requestHeaders = new Headers(request.headers);
  for (const h of UNTRUSTED_INTERNAL_HEADERS) {
    requestHeaders.delete(h);
  }

  const pathname = request.nextUrl.pathname;

  // Only normalize the locale segment. Leave the rest of the URL and query intact.
  const prefix = /^\/(?:en|hi|ru)(?=\/|$)/i.exec(pathname);
  if (prefix && (request.method === "GET" || request.method === "HEAD")) {
    const locale = prefix[0].toLowerCase();
    const segment = locale === "/en" ? "" : locale;
    if (segment !== prefix[0]) {
      const url = request.nextUrl.clone();
      url.pathname = segment + pathname.slice(prefix[0].length) || "/";
      return NextResponse.redirect(url, 308);
    }
  }

  // Redirect Devanagari Hindi paths (/हिन्दी/* or /हिंदी/*) cleanly to /hi/*
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    decodedPath = pathname;
  }
  for (const prefix of ["/हिन्दी", "/हिंदी"]) {
    if (decodedPath === prefix || decodedPath.startsWith(`${prefix}/`)) {
      const url = request.nextUrl.clone();
      url.pathname = `/hi${decodedPath.slice(prefix.length)}`;
      return NextResponse.redirect(url, 308);
    }
  }

  const fp = await computeClientFingerprint(
    request,
    process.env.HMAC_SECRET_CURRENT ?? process.env.WEBHOOK_HMAC_SECRET,
  );

  // 3. Active Canary Traps
  if (isCanaryPath(pathname)) {
    await banEdgeFingerprint(fp, `canary:${pathname}`);
    console.warn("[security][canary-hit]", {
      path: pathname,
      fingerprintPrefix: fp.slice(0, 12),
    });
    const jitter = 40 + Math.floor(Math.random() * 50);
    await new Promise((resolve) => setTimeout(resolve, jitter));
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 4. Quarantine Ban Enforcement
  if (await checkEdgeBan(fp)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 5. Strict HTTP Method Allowlisting
  if (!isMethodAllowed(pathname, request.method)) {
    return NextResponse.json(
      { error: "Method Not Allowed" },
      { status: 405 },
    );
  }

  // 6. Per-Request Cryptographic CSP Nonce + Locale propagation
  const nonce = generateNonce();
  // Next reads the request CSP when stamping bootstrap scripts. Vercel
  // does not automatically copy the response policy into the renderer.
  const csp = buildCsp(nonce, request.nextUrl.hostname);
  requestHeaders.set("Content-Security-Policy", csp);
  requestHeaders.set("x-nonce", nonce);
  const firstSegment = pathname.split("/")[1]?.toLowerCase() ?? "";
  requestHeaders.set("x-locale", firstSegment === "hi" || firstSegment === "ru" ? firstSegment : "en");

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload",
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Embedder-Policy", "credentialless");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|videos/|logos/).*)",
  ],
};
