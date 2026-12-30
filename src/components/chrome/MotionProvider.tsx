"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

/**
 * Globally enforces `prefers-reduced-motion` across all Framer Motion
 * springs, scroll-linked animations, and infinite loops.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
