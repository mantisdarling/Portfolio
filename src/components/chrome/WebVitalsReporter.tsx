"use client";

import { useReportWebVitals } from "next/web-vitals";

/**
 * Privacy-friendly Core Web Vitals reporter (LCP, INP, CLS, FCP, TTFB)
 * using Next.js's built-in hook with zero third-party trackers or cookies.
 */
export function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV === "development") {
      if (metric.name === "LCP" || metric.name === "INP" || metric.name === "CLS") {
        console.debug(`[WebVitals] ${metric.name}:`, Math.round(metric.value * 100) / 100);
      }
    }
  });

  return null;
}
