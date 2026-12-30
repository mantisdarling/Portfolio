"use client";
import {useMotionPreference} from "@/components/chrome/MotionProvider";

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
      className="mr-[0.26em] inline-block text-inherit"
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
  const {reduced}=useMotionPreference();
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
        const prefersReduced = reduced;
        setRevealedCount(prefersReduced ? nextLine.split(" ").length : 0);
      } else {
        setHasQuip(false);
        setDisplayLine(line);
      }
    };
    window.addEventListener("buddy:seat-change", onActiveChange);
    return () => window.removeEventListener("buddy:seat-change", onActiveChange);
  }, [id, line,reduced]);

  const useTimedReveal = id === "hero" || hasQuip;

  useEffect(() => {
    if (!useTimedReveal) return;
    const total = displayLine.split(" ").length;
    const prefersReduced =
      reduced;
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
  }, [useTimedReveal, displayLine,reduced]);

  const words = displayLine.split(" ");

  const textBlock = (
    <p
      className={
        textClassName ||
        (align === "stack"
          ? "font-darling max-w-[46ch] text-center text-[11px] leading-[1.7] sm:text-[13px]"
          : "font-darling max-w-[34ch] text-left text-[10.5px] leading-[1.6] sm:text-[11px] sm:leading-[1.65]")
      }
    >
      {useTimedReveal
        ? words.map((word, idx) => {
            const isShown = idx < revealedCount;
            return (
              <span
                key={`${word}-${idx}`}
                className={`mr-[0.26em] inline-block transition-all duration-300 ease-out ${
                  isShown
                    ? "translate-y-0 text-inherit opacity-100"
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
    </p>
  );

  const anchorSlot = (
    <div
      ref={seatRef}
      data-buddy-seat-anchor={id}
      data-buddy-size={size}
      style={{ width: size, height: size }}
      className={id === "hero" ? "shrink-0 max-sm:!size-24" : "shrink-0"}
      aria-hidden="true"
    />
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
  const {reduced}=useMotionPreference();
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
      reduced;
    if (prefersReduced) return;

    const onMove = (e: MouseEvent) => {
      const rect = moverRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.tanh((e.clientX-rect.left-rect.width/2)/170);
      const y = Math.tanh((e.clientY-rect.top-rect.height/2)/170);
      setGaze({ x, y });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduced]);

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
    const shell = mover.querySelector("button");
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let lastSplash = -Infinity;
    let returning = false;
    try {
      returning = localStorage.getItem("darling-seen") === "yes" && !sessionStorage.getItem("darling-session");
      localStorage.setItem("darling-seen","yes");
      sessionStorage.setItem("darling-session","yes");
    } catch {}
    function react(frames: Keyframe[], duration:number) {
      if (!shell || document.documentElement.hasAttribute("data-reduced")) return;
      shell.animate(frames,{duration,easing:"cubic-bezier(.2,.68,.25,1)"});
    }
    react([{transform:"translateY(22%) scale(.15,.06)"},{transform:"translateY(-3%) scale(.94,1.09)",offset:.6},{transform:"none"}],930);
    let rafId = 0;

    const pickTargetAnchor = (): HTMLElement | null => {
      const anchors = Array.from(
        document.querySelectorAll<HTMLElement>("[data-buddy-seat-anchor]"),
      );
      if (!anchors.length) return null;

      const viewCenter = window.innerHeight * 0.48;
      let best: HTMLElement | null = null;
      let bestScore = Infinity;

      for (const el of anchors) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        // Prefer anchors inside or near the viewport
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(centerY - viewCenter);
        if (dist < bestScore) {
          bestScore = dist;
          best = el;
        }
      }
      return best;
    };

    const requestTick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };
    const tick = () => {
      rafId = 0;
      const target = pickTargetAnchor();
      if (target) {
        const rect = target.getBoundingClientRect();
        const targetSize = rect.width;
        const targetX = rect.left;
        const targetY = rect.top;
        const targetId = target.dataset.buddySeatAnchor || "hero";

        const now = performance.now();
        const velocity = (window.scrollY-lastY)/Math.max(8,now-lastTime);
        lastTime = now;
        lastY = window.scrollY;
        if (targetId === "dial" && Math.abs(velocity)>1.1 && now-lastSplash>960) {
          lastSplash=now;
          const lean = 14*Math.sign(velocity);
          react([{transform:"none"},{transform:"rotate("+lean+"deg) scale(1.09,.91)"},{transform:"rotate("+(-lean)+"deg)"},{transform:"rotate(5deg)"},{transform:"none"}],520);
        }
        if (targetId !== activeIdRef.current) {
          if(targetId === "cta") react([0,-14,12,-9,6,0].map(deg=>({transform:"rotate("+deg+"deg) translateY("+(-Math.abs(deg)/2)+"%)"})),1100);
          activeIdRef.current = targetId;
          window.dispatchEvent(
            new CustomEvent("buddy:seat-change", { detail: { id: targetId } }),
          );
        }

        if (!initialized || window.innerWidth < 768 || document.documentElement.hasAttribute("data-reduced")) {
          currentX = targetX;
          currentY = targetY;
          currentSize = targetSize;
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
        const flying = Math.hypot(targetX - currentX, targetY - currentY) > 24 || targetY + targetSize < 0 || targetY > window.innerHeight;
        mover.style.opacity = flying ? "0" : "1";
        mover.style.visibility = flying ? "hidden" : "visible";
        if (Math.abs(targetX-currentX)+Math.abs(targetY-currentY)+Math.abs(targetSize-currentSize)>.25) requestTick();
      }
    };

    // Trigger initial seat activation
    window.dispatchEvent(
      new CustomEvent("buddy:seat-change", { detail: { id: "hero", quip: returning ? ({en:"Welcome back. Where shall we pick up?", hi:"फिर स्वागत है। कहाँ से शुरू करें?", ru:"С возвращением! Продолжим?"} as Record<string,string>)[document.documentElement.lang] : undefined } }),
    );
    const observer = new ResizeObserver(requestTick);
    observer.observe(document.body);
    document.querySelectorAll("[data-buddy-seat-anchor]").forEach(el=>observer.observe(el));
    window.addEventListener("resize",requestTick);
    window.addEventListener("scroll",requestTick,{passive:true});
    requestTick();
    return ()=>{
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize",requestTick);
      window.removeEventListener("scroll",requestTick);
    };
  }, []);

  const handleTap = () => {
    playPop();
    setBlinking(true);
    const prefersReduced =
      reduced;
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
        className={`pointer-events-auto h-full w-full cursor-pointer rounded-full transition-transform duration-300 hover:scale-105 ${
          bouncing ? "-translate-y-2 scale-95" : ""
        }`}
      >
        <WebGLErrorBoundary size={156}>
          <ThreeChromeMascot
            size={156}
            showFace
            gazeX={gaze.x}
            gazeY={gaze.y}
            blink={blinking}
          />
        </WebGLErrorBoundary>
      </button>
    </div>
  );
}
