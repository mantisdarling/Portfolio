"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

interface WordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function ScrubWord({ children, progress, range }: WordProps) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span style={{ opacity }} className="mr-[0.26em] inline-block">
      {children}
    </motion.span>
  );
}

interface ScrubStatementProps {
  text: string;
  className?: string;
}

/**
 * Scroll-scrubbed editorial statement where words light up from #c6c6c0 to #161615.
 */
export function ScrubStatement({ text, className = "" }: ScrubStatementProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.4"],
  });

  const words = text.split(" ");

  return (
    <p
      ref={containerRef}
      className={`mx-auto max-w-[24ch] text-balance text-center text-[clamp(1.85rem,4.4vw,3.4rem)] font-medium leading-[1.15] tracking-[-0.025em] text-[#161615] ${className}`.trim()}
    >
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = start + 1 / words.length;
        return (
          <ScrubWord key={`${word}-${idx}`} progress={scrollYProgress} range={[start, end]}>
            {word}
          </ScrubWord>
        );
      })}
    </p>
  );
}
