"use client";

import { useReportWebVitals } from "next/web-vitals";

let sampled: boolean | undefined;

function report({ name, value }: { name: string; value: number }) {
  if (!["LCP", "INP", "CLS", "FCP", "TTFB"].includes(name)) return;
  if (process.env.NODE_ENV !== "production") {
    console.debug("[WebVitals]", name, value);
    return;
  }
  sampled ??= Math.random() < 0.1;
  if (!sampled || navigator.doNotTrack === "1") return;

  // Report numbers only. Never forward metric entries, identifiers or URL parameters.
  void fetch("/api/vitals", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    headers: { "X-Vital": name, "X-Value": value.toFixed(4) },
  }).catch(() => {});
}

export function WebVitalsReporter() {
  useReportWebVitals(report);
  return null;
}
