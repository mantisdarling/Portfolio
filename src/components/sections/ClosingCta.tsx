"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { BuddySeat } from "@/components/chrome/ChromeMascot";
import { MetalButton } from "@/components/ui/MetalButton";

interface ClosingCtaProps {
  onOpenContact: () => void;
}

const HEADLINE_WORDS = ["Let's", "build", "something", "real."] as const;

/**
 * Awwwards-style closing CTA with masked kinetic typography, expanding hairline
 * rule, cursor-reactive spotlight, and staggered subcopy + chrome button reveal.
 */
export function ClosingCta({ onOpenContact }: ClosingCtaProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(contentRef, { once: true, amount: 0.15 });

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24 });
  const glowLeft = useTransform(smoothX, [0, 1], ["15%", "85%"]);
  const glowTop = useTransform(smoothY, [0, 1], ["20%", "80%"]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width);
    pointerY.set((e.clientY - rect.top) / rect.height);
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="wrap relative overflow-hidden py-20 sm:py-28"
    >
      {/* Subtle cursor-tracking ambient studio sheen */}
      <motion.div
        aria-hidden="true"
        style={{ left: glowLeft, top: glowTop }}
        className="pointer-events-none absolute -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(22,22,21,0.045)_0%,rgba(0,157,255,0.04)_45%,transparent_75%)] blur-2xl"
      />

      {/* Animated top hairline rule */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="h-px w-full origin-left bg-[#ebebe7]"
      />

      <div ref={contentRef} className="flex flex-col items-start gap-6 pt-14">
        <BuddySeat
          id="cta"
          size={64}
          line="Let's talk. The form is rate-limited and very polite."
        />

        {/* Masked kinetic word-by-word headline triggered by parent container */}
        <h2 className="max-w-[16ch] text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#161615]">
          {HEADLINE_WORDS.map((word, idx) => {
            const isAccentWord = word === "real.";
            return (
              <span
                key={word}
                className="mr-[0.24em] inline-block overflow-hidden pb-[0.06em] align-bottom"
              >
                <motion.span
                  initial={{ y: "105%", rotateZ: 2, opacity: 0 }}
                  animate={
                    isInView
                      ? { y: "0%", rotateZ: 0, opacity: 1 }
                      : { y: "105%", rotateZ: 2, opacity: 0 }
                  }
                  transition={{
                    duration: 0.72,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative inline-block will-change-transform"
                >
                  {word}
                  {isAccentWord && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={{
                        duration: 0.75,
                        delay: 0.38,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="absolute -bottom-0.5 left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-[#161615] via-[#8a8a85] to-[#161615]/30"
                    />
                  )}
                </motion.span>
              </span>
            );
          })}
        </h2>

        <motion.p
          initial={{ y: 16, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : { y: 16, opacity: 0 }}
          transition={{ duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[44ch] text-[15px] leading-relaxed text-[#8a8a85]"
        >
          If you care about open source, empirical research, AI security, or
          fundamental computational problems. Send a message.
        </motion.p>

        <motion.div
          initial={{ y: 12, scale: 0.94, opacity: 0 }}
          animate={
            isInView
              ? { y: 0, scale: 1, opacity: 1 }
              : { y: 12, scale: 0.94, opacity: 0 }
          }
          transition={{ duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="pt-2"
        >
          <MetalButton onClick={onOpenContact}>Contact</MetalButton>
        </motion.div>
      </div>
    </section>
  );
}
