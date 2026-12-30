const metrics = new Set(["CLS", "LCP", "INP", "TTFB", "FCP"]);

// Bound log volume per server instance without storing visitor identifiers.
let windowStart = 0;
let logged = 0;

export function POST({ headers }: Request) {
  if (headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 403 });
  }
  const name = headers.get("x-vital") ?? "";
  const raw = headers.get("x-value") ?? "";
  if (!metrics.has(name) || !/^\d{1,6}(?:\.\d{1,4})?$/.test(raw)) {
    return new Response(null, { status: 400 });
  }
  const now = Date.now();
  if (now - windowStart >= 60_000) {
    windowStart = now;
    logged = 0;
  }
  if (logged < 300) {
    logged++;
    console.info("[web-vital]", { name, value: Number(raw) });
  }
  return new Response(null, { status: 204 });
}
