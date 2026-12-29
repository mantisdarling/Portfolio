"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { BuddySeat } from "@/components/chrome/ChromeMascot";
import { MetalButton } from "@/components/ui/MetalButton";

interface ClosingCtaProps {
  onOpenContact: () => void;
}

const LINE_ONE = ["Let's", "build"] as const;
const LINE_TWO = ["something", "real."] as const;

/**
 * Awwwards-style closing CTA combining scroll-driven parallax drift,
 * 3D perspective masked word reveals, and a cursor-tracking ambient sheen.
 */
export function ClosingCta({ onOpenContact }: ClosingCtaProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(contentRef, { once: true, amount: 0.2 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const lineOneX = useTransform(scrollYProgress, [0, 1], [-28, 0]);
  const lineTwoX = useTransform(scrollYProgress, [0, 1], [32, 0]);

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
        className="pointer-events-none absolute -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(22,22,21,0.05)_0%,rgba(0,157,255,0.045)_45%,transparent_75%)] blur-2xl"
      />

      {/* Animated top hairline rule */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="h-px w-full origin-left bg-[#ebebe7]"
      />

      <div ref={contentRef} className="flex flex-col items-start gap-6 pt-14">
        <BuddySeat
          id="cta"
          size={64}
          line="Let's talk. The form is rate-limited and very polite."
        />

        {/* Scroll-parallax + 3D perspective masked kinetic headline */}
        <h2
          className="max-w-[16ch] text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#161615]"
          style={{ perspective: "900px" }}
        >
          <motion.span style={{ x: lineOneX }} className="block">
            {LINE_ONE.map((word, idx) => (
              <span
                key={word}
                className="mr-[0.24em] inline-block overflow-hidden pb-[0.06em] align-bottom"
              >
                <motion.span
                  initial={{
                    y: "110%",
                    rotateX: 36,
                    filter: "blur(6px)",
                    opacity: 0,
                  }}
                  animate={
                    isInView
                      ? { y: "0%", rotateX: 0, filter: "blur(0px)", opacity: 1 }
                      : { y: "110%", rotateX: 36, filter: "blur(6px)", opacity: 0 }
                  }
                  transition={{
                    duration: 0.8,
                    delay: 0.08 + idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block origin-bottom will-change-transform"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </motion.span>

          <motion.span style={{ x: lineTwoX }} className="block">
            {LINE_TWO.map((word, idx) => (
              <span
                key={word}
                className="mr-[0.24em] inline-block overflow-hidden pb-[0.06em] align-bottom"
              >
                <motion.span
                  initial={{
                    y: "110%",
                    rotateX: 36,
                    filter: "blur(6px)",
                    opacity: 0,
                  }}
                  animate={
                    isInView
                      ? { y: "0%", rotateX: 0, filter: "blur(0px)", opacity: 1 }
                      : { y: "110%", rotateX: 36, filter: "blur(6px)", opacity: 0 }
                  }
                  transition={{
                    duration: 0.85,
                    delay: 0.28 + idx * 0.11,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`inline-block origin-bottom will-change-transform ${
                    word === "real."
                      ? "bg-gradient-to-r from-[#161615] via-[#5a5a56] to-[#161615] bg-clip-text text-transparent"
                      : ""
                  }`}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </motion.span>
        </h2>

        <motion.p
          initial={{ y: 18, opacity: 0 }}
          animate={isInView ? { y: 0, opacity: 1 } : { y: 18, opacity: 0 }}
          transition={{ duration: 0.7, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[44ch] text-[15px] leading-relaxed text-[#8a8a85]"
        >
          If you care about open source, empirical research, AI security, or
          fundamental computational problems. Send a message.
        </motion.p>

        <motion.div
          initial={{ y: 14, scale: 0.94, opacity: 0 }}
          animate={
            isInView
              ? { y: 0, scale: 1, opacity: 1 }
              : { y: 14, scale: 0.94, opacity: 0 }
          }
          transition={{ duration: 0.65, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
          className="pt-2"
        >
          <MetalButton onClick={onOpenContact}>Contact</MetalButton>
        </motion.div>
      </div>
    </section>
  );
}
