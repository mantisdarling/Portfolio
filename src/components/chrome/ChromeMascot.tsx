"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useSound } from "@/components/chrome/SoundProvider";
import { ThreeChromeMascot } from "@/components/chrome/ThreeChromeMascot";
import { WebGLErrorBoundary } from "@/components/chrome/WebGLErrorBoundary";

const TAP_QUIPS = [
  "Careful! You'll smudge the chrome.",
  "I keep the records safe. Even while blinking.",
  "Bitten by curiosity, tangled in code.",
  "A guardian of memory and inquiry alike.",
  "Scroll slowly. Every record has its own story.",
];

// Reserve Darling's face on the first server paint and on devices without WebGL.
// Both copies occupy the same bounds as the original 3D renderer.
function DarlingPreview({ blink = false }: { blink?: boolean }) {
  return (
    <span className="darling-preview" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="h-full w-full">
        {[34, 66].map(x => (
          <g key={x} transform={`translate(${x} 55) scale(1 ${blink ? 0.13 : 1})`}>
            <ellipse rx="7.5" ry="11" fill="#0a0a0e" />
            <circle cx="-2" cy="-4" r="2.4" fill="white" />
            <circle cx="2.8" cy="4" r="1.2" fill="white" />
          </g>
        ))}
        <path d="M44 59 Q50 64 56 59" fill="none" stroke="#0a0a0e" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

interface BuddySeatProps {
  id: string;
  line: string;
  size?: number;
  align?: "left" | "right" | "stack";
  textClassName?: string;
  className?: string;
}

function ScrollMinecraftWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  const y = useTransform(progress, range, [4, 0]);
  return (
    <motion.span
      style={{ opacity, y }}
      className="mr-[0.26em] inline-block text-[#161615]"
    >
      {word}
    </motion.span>
  );
}

/**
 * Inline editorial seat where the persistent Darling mascot docks on scroll.
 * Non-hero seats scrub their Minecraft words directly with scroll progress.
 */
export function BuddySeat({
  id,
  line,
  size = 68,
  align = "left",
  textClassName = "",
  className = "",
}: BuddySeatProps) {
  const [hasQuip, setHasQuip] = useState(false);
  const [displayLine, setDisplayLine] = useState(line);
  const [revealedCount, setRevealedCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const seatRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.92", "center 0.56"],
  });

  useEffect(() => {
    const onActiveChange = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string; quip?: string }>).detail;
      if (detail.id !== id) return;

      if (detail.quip) {
        const nextLine = detail.quip;
        setHasQuip(true);
        setDisplayLine(nextLine);
        const prefersReduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        setRevealedCount(prefersReduced ? nextLine.split(" ").length : 0);
      } else {
        setHasQuip(false);
        setDisplayLine(line);
      }
    };
    window.addEventListener("buddy:seat-change", onActiveChange);
    return () => window.removeEventListener("buddy:seat-change", onActiveChange);
  }, [id, line]);

  const useTimedReveal = id === "hero" || hasQuip;

  useEffect(() => {
    if (!useTimedReveal) return;
    const total = displayLine.split(" ").length;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const t = window.setTimeout(() => setRevealedCount(total), 0);
      return () => window.clearTimeout(t);
    }

    const timer = window.setInterval(() => {
      setRevealedCount((prev) => {
        const next = prev + 1;
        if (next >= total) window.clearInterval(timer);
        return next;
      });
    }, 38);
    return () => window.clearInterval(timer);
  }, [useTimedReveal, displayLine]);

  const words = displayLine.split(" ");

  const captionClass = textClassName ||
    (align === "stack"
      ? "font-darling max-w-[46ch] text-center text-[11px] leading-[1.7] sm:text-[13px]"
      : "font-darling max-w-[34ch] text-left text-[10.5px] leading-[1.6] sm:text-[11px] sm:leading-[1.65]");
  const textBlock = (
    <p data-buddy-caption={id} className={`${captionClass} relative`}>
      {/* Keep the original line breaks at every width when Darling replies. */}
      {id === "hero" && hasQuip && (
        <span aria-hidden="true" className="invisible">
          {line.split(" ").map((word, idx) => (
            <span key={idx} className="mr-[0.26em] inline-block">{word}</span>
          ))}
        </span>
      )}
      <span className={id === "hero" && hasQuip ? "absolute inset-x-0 top-0" : "contents"}>
        {useTimedReveal
          ? words.map((word, idx) => {
              const isShown = idx < revealedCount;
              return (
                <span
                  key={`${word}-${idx}`}
                  className={`mr-[0.26em] inline-block transition-all duration-300 ease-out ${
                    isShown
                      ? "translate-y-0 text-[#161615] opacity-100"
                      : "translate-y-1 text-[#c6c6c0] opacity-35"
                  }`}
                >
                  {word}
                </span>
              );
            })
          : words.map((word, idx) => {
              const start = idx / words.length;
              const end = Math.min(1, start + 1.5 / words.length);
              return (
                <ScrollMinecraftWord
                  key={`${word}-${idx}`}
                  word={word}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
      </span>
    </p>
  );

  const anchorSlot = (
    <div
      ref={seatRef}
      data-buddy-seat-anchor={id}
      data-buddy-size={size}
      style={{ width: size, height: size }}
      className="relative shrink-0"
      aria-hidden="true"
    >
      {id === "hero" && <DarlingPreview />}
    </div>
  );

  if (align === "stack") {
    return (
      <div
        ref={containerRef}
        className={`flex flex-col items-center gap-5 text-center ${className}`.trim()}
      >
        {anchorSlot}
        {textBlock}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`inline-flex max-w-full items-center gap-3.5 sm:gap-6 ${className}`.trim()}
    >
      {align === "right" ? (
        <>
          {textBlock}
          {anchorSlot}
        </>
      ) : (
        <>
          {anchorSlot}
          {textBlock}
        </>
      )}
    </div>
  );
}

/**
 * Single persistent Three.js liquid-chrome mascot that smoothly moves and
 * docks into whichever [data-buddy-seat-anchor] is active in the viewport.
 */
export function ChromeMascot() {
  const { playPop } = useSound();
  const moverRef = useRef<HTMLDivElement>(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const activeIdRef = useRef<string>("hero");
  const quipIdxRef = useRef<number>(0);
  const blinkTimerRef = useRef<number | null>(null);
  const tapTimersRef = useRef<number[]>([]);

  // Cursor gaze tracking in 3D
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onMove = (e: MouseEvent) => {
      const x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      const y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      setGaze({ x, y });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Natural blinking
  useEffect(() => {
    const id = window.setInterval(() => {
      setBlinking(true);
      if (blinkTimerRef.current !== null) {
        window.clearTimeout(blinkTimerRef.current);
      }
      blinkTimerRef.current = window.setTimeout(() => {
        setBlinking(false);
        blinkTimerRef.current = null;
      }, 145);
    }, 3900);
    return () => {
      window.clearInterval(id);
      if (blinkTimerRef.current !== null) {
        window.clearTimeout(blinkTimerRef.current);
      }
      for (const timer of tapTimersRef.current) {
        window.clearTimeout(timer);
      }
      tapTimersRef.current = [];
    };
  }, []);

  // Smoothly fly & dock to the closest visible [data-buddy-seat-anchor]
  useEffect(() => {
    const mover = moverRef.current;
    if (!mover) return;

    let currentX = window.innerWidth / 2 - 70;
    let currentY = window.innerHeight / 2 - 70;
    let currentSize = 140;
    let initialized = false;
    let rafId = 0;

    // Seat elements are fixed for the lifetime of the homepage; their positions move.
    const anchors = document.querySelectorAll<HTMLElement>("[data-buddy-seat-anchor]");
    const hero = document.querySelector<HTMLElement>('[data-buddy-seat-anchor="hero"]');
    const pickTargetAnchor = () => {
      if (!anchors.length) return null;

      const viewCenter = window.innerHeight * 0.48;
      let best: { element: HTMLElement; rect: DOMRect } | null = null;
      let bestScore = Infinity;

      for (const el of anchors) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        // Prefer anchors inside or near the viewport
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(centerY - viewCenter);
        if (dist < bestScore) {
          bestScore = dist;
          best = { element: el, rect };
        }
      }
      return best;
    };

    const tick = () => {
      const seat = pickTargetAnchor();
      if (seat) {
        const { element: target, rect } = seat;
        const targetSize = Number(target.dataset.buddySize || rect.width || 68);
        const targetX = rect.left;
        const targetY = rect.top;
        const targetId = target.dataset.buddySeatAnchor || "hero";

        if (targetId !== activeIdRef.current) {
          activeIdRef.current = targetId;
          window.dispatchEvent(
            new CustomEvent("buddy:seat-change", { detail: { id: targetId } }),
          );
        }

        if (!initialized) {
          currentX = targetX;
          currentY = targetY;
          currentSize = targetSize;
          hero?.setAttribute("data-docked", "");
          initialized = true;
        } else {
          // Smooth spring-like lerp toward the active seat
          currentX += (targetX - currentX) * 0.16;
          currentY += (targetY - currentY) * 0.16;
          currentSize += (targetSize - currentSize) * 0.16;
        }

        mover.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
        mover.style.width = `${currentSize.toFixed(1)}px`;
        mover.style.height = `${currentSize.toFixed(1)}px`;
        mover.style.opacity = "1";
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Trigger initial seat activation
    window.dispatchEvent(
      new CustomEvent("buddy:seat-change", { detail: { id: "hero" } }),
    );
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      hero?.removeAttribute("data-docked");
    };
  }, []);

  const handleTap = () => {
    playPop();
    setBlinking(true);
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      setBouncing(true);
    }
    const quip = TAP_QUIPS[quipIdxRef.current % TAP_QUIPS.length]!;
    quipIdxRef.current += 1;

    window.dispatchEvent(
      new CustomEvent("buddy:seat-change", {
        detail: { id: activeIdRef.current, quip },
      }),
    );

    const t1 = window.setTimeout(() => setBlinking(false), 180);
    const t2 = window.setTimeout(() => setBouncing(false), 360);
    tapTimersRef.current.push(t1, t2);
  };

  return (
    <div
      ref={moverRef}
      style={{ top: 0, left: 0, opacity: 0 }}
      className="pointer-events-none fixed z-30 will-change-transform"
    >
      <button
        type="button"
        onClick={handleTap}
        aria-label="Darling, Keeper of Records and Research. Click for a reaction."
        className={`pointer-events-auto relative h-full w-full cursor-pointer rounded-full transition-transform duration-300 hover:scale-105 ${
          bouncing ? "-translate-y-2 scale-95" : ""
        }`}
      >
        <WebGLErrorBoundary>
          <ThreeChromeMascot
            size={156}
            showFace
            gazeX={gaze.x}
            gazeY={gaze.y}
            blink={blinking}
          />
        </WebGLErrorBoundary>
        <DarlingPreview blink={blinking} />
      </button>
    </div>
  );
}
