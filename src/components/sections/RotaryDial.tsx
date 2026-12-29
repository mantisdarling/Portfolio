"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { BuddySeat } from "@/components/chrome/ChromeMascot";
import { useSound } from "@/components/chrome/SoundProvider";

interface DialItem {
  name: string;
  role: string;
  year: string;
  image?: string;
  accent: string;
  tag: string;
}

const DIAL_ORGS: DialItem[] = [
  {
    name: "UT Austin",
    role: "Affiliated Researcher & HETDEX Collaborator, 2026",
    year: "2026",
    image: "/images/dial-ut-austin.jpg",
    accent: "#bf5700",
    tag: "TACC / HETDEX",
  },
  {
    name: "NASA",
    role: "Dark Energy Explorers & Dragonfly Boarding Pass, 2026",
    year: "2026",
    image: "/images/nasa-dragonfly.jpg",
    accent: "#0b3d91",
    tag: "SPACE EXPLORATION",
  },
  {
    name: "UNICEF MUN",
    role: "Delegate, UNGDS MUN 2026 · Child Protection",
    year: "2026",
    image: "/images/unicef-ungds-mun-2026.jpg",
    accent: "#1cabe2",
    tag: "MODEL UN",
  },
  {
    name: "New Zealand CSW",
    role: "Delegate, GENZ III MUN 2026 · Commission on Women",
    year: "2026",
    image: "/images/genz-mun-delegate-badge.jpg",
    accent: "#161615",
    tag: "PUBLIC POLICY",
  },
  {
    name: "IIT Madras",
    role: "B.S. Data Science · Replicathon Star Performer, 2026",
    year: "2026",
    image: "/images/iitm-research-park.jpg",
    accent: "#7c1c1c",
    tag: "EDUCATION",
  },
  {
    name: "US Army VDP",
    role: "Offensive Security Researcher · army.mil, 2026",
    year: "2026",
    image: "/images/dial-us-army-vdp.jpg",
    accent: "#161615",
    tag: "SECURITY",
  },
  {
    name: "XY Combinator",
    role: "Director · Operations & AI Engineering, 2023 to 2026",
    year: "2023",
    image: "/images/dial-xy-combinator.jpg",
    accent: "#161615",
    tag: "LEADERSHIP",
  },
  {
    name: "Stealth",
    role: "Co-Founder · 950M+ Digital India, 2026",
    year: "2026",
    image: "/images/dial-stealth.jpg",
    accent: "#161615",
    tag: "VENTURE",
  },
  {
    name: "Rubin Observatory",
    role: "NSF and DOE Citizen Scientist · Deep Field, 2026",
    year: "2026",
    image: "/images/dial-rubin-observatory.jpg",
    accent: "#0f766e",
    tag: "ASTRONOMY",
  },
  {
    name: "MultiGP FPV",
    role: "Pilot · Callsign MANTISDARLING (#50772), 2026",
    year: "2026",
    image: "/images/dial-multigp-fpv.jpg",
    accent: "#dc2f02",
    tag: "DRONE RACING",
  },
];

const ITEM_STEP_DEG = 34;
const TOTAL_TICKS = 144;

/**
 * Giant horizon-arc Rotary Dial with spring-damped rotation, tactile pin snap,
 * and a dramatic chromatic splash wave whenever the dial lands on a new item.
 */
export function RotaryDial() {
  const { playTick } = useSound();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  const rawRotation = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -((DIAL_ORGS.length - 1) * ITEM_STEP_DEG)],
  );

  const rotation = useSpring(rawRotation, {
    stiffness: 115,
    damping: 20,
    mass: 0.9,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(
      DIAL_ORGS.length - 1,
      Math.max(0, Math.round(latest * (DIAL_ORGS.length - 1))),
    );
    if (next !== activeIdx) {
      setActiveIdx(next);
      playTick();
    }
  });

  const active = DIAL_ORGS[activeIdx] ?? DIAL_ORGS[0]!;

  return (
    <section
      ref={wrapperRef}
      id="dial"
      className="relative h-[380vh] bg-white"
      aria-label="Select research, ventures and client work"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-end overflow-hidden bg-white">
        {/* Top 12-o'clock chrome ball-pin needle that ticks on each stop */}
        <motion.div
          key={`pin-${activeIdx}`}
          initial={{ y: -4, scale: 1.08 }}
          animate={{ y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          aria-hidden="true"
          className="pointer-events-none absolute top-[10.5vh] z-30 flex flex-col items-center"
        >
          <span
            className="h-3.5 w-3.5 rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
            style={{
              background:
                "radial-gradient(circle at 32% 30%, #ffffff 0%, #c8cdd4 30%, #3d4045 65%, #111111 100%)",
            }}
          />
          <span className="h-7 w-[1px] bg-[#6e6e6a]" />
        </motion.div>

        {/* Giant horizon dome container anchored low so only the top arc shows */}
        <div className="relative flex h-[min(1480px,140vw)] w-[min(1480px,140vw)] shrink-0 translate-y-[44%] items-center justify-center sm:translate-y-[40%]">
          <motion.div
            style={{ rotate: rotation }}
            className="relative h-full w-full rounded-full bg-[#f5f5f2] shadow-[inset_0_1px_0_rgba(0,0,0,0.03)]"
          >
            {/* 144 fine perimeter tick marks */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 1000 1000"
            >
              {Array.from({ length: TOTAL_TICKS }).map((_, i) => {
                const a = (i * 360) / TOTAL_TICKS;
                const rad = ((a - 90) * Math.PI) / 180;
                const rOuter = 490;
                const rInner = i % 3 === 0 ? 480 : 483;
                const x1 = (500 + rOuter * Math.cos(rad)).toFixed(2);
                const y1 = (500 + rOuter * Math.sin(rad)).toFixed(2);
                const x2 = (500 + rInner * Math.cos(rad)).toFixed(2);
                const y2 = (500 + rInner * Math.sin(rad)).toFixed(2);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#d2d2cc"
                    strokeWidth="1"
                  />
                );
              })}
            </svg>

            {/* Radial org labels with major tick line right above each name */}
            {DIAL_ORGS.map((org, idx) => {
              const angle = idx * ITEM_STEP_DEG;
              const isSelected = idx === activeIdx;
              return (
                <div
                  key={org.name}
                  className="pointer-events-none absolute left-1/2 top-1/2 flex h-1/2 w-0 origin-top justify-center"
                  style={{ transform: `rotate(${angle + 180}deg)` }}
                >
                  <div
                    className="flex flex-col items-center gap-1.5"
                    style={{
                      transform: "translateY(26px) rotate(180deg)",
                    }}
                  >
                    <span
                      className={`block h-4 w-[1.25px] transition-colors duration-200 ${
                        isSelected ? "bg-[#161615]" : "bg-[#8a8a85]"
                      }`}
                    />
                    <span
                      className={`whitespace-nowrap text-[12px] tracking-[-0.01em] transition-colors duration-200 sm:text-[13px] ${
                        isSelected
                          ? "font-medium text-[#161615]"
                          : "font-normal text-[#8a8a85]"
                      }`}
                    >
                      {org.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Stationary center stage floating over the upper half of the dome */}
        <div className="pointer-events-none absolute inset-x-0 top-[21vh] z-20 flex flex-col items-center px-4">
          {/* Inline Buddy seat inside the dome */}
          <BuddySeat
            id="dial"
            size={68}
            line="Keep scrolling and watch it spin! I'll shout the names. Professionally."
            className="mb-8"
          />

          {/* Center preview flanked by clean frosted-glass wings and pure water splash */}
          <div className="relative flex w-full max-w-[780px] items-stretch justify-center gap-0">
            {/* Pure crystal water splash wave + 3 concentric liquid ripples on each dial snap */}
            <motion.div
              key={`water-wave-${activeIdx}`}
              initial={{ scale: 0.52, opacity: 0.95 }}
              animate={{ scale: 2.35, opacity: 0 }}
              transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-14 -z-10 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(196,225,246,0.68) 38%, rgba(226,240,252,0.36) 66%, transparent 100%)",
                filter: "blur(12px)",
              }}
            />

            <motion.div
              key={`ripple-1-${activeIdx}`}
              initial={{ scale: 0.68, opacity: 0.92 }}
              animate={{ scale: 1.95, opacity: 0 }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] border-2 border-[#b4d4ea]/90 shadow-[0_0_32px_rgba(255,255,255,0.95),inset_0_0_24px_rgba(195,224,245,0.65)]"
            />

            <motion.div
              key={`ripple-2-${activeIdx}`}
              initial={{ scale: 0.76, opacity: 0.82 }}
              animate={{ scale: 2.25, opacity: 0 }}
              transition={{ duration: 0.95, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-5 -z-10 rounded-[3rem] border-2 border-[#cfe4f3]/80"
            />

            <motion.div
              key={`ripple-3-${activeIdx}`}
              initial={{ scale: 0.84, opacity: 0.68 }}
              animate={{ scale: 2.55, opacity: 0 }}
              transition={{ duration: 1.08, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[3.5rem] border border-[#dceaf5]/75"
            />

            {/* Crisp crystal water droplets bursting well past the card & glass wings */}
            {[
              { x: -245, y: -115, s: 12 },
              { x: -295, y: -22, s: 9 },
              { x: -260, y: 98, s: 11 },
              { x: -120, y: -148, s: 8 },
              { x: 125, y: -145, s: 9 },
              { x: 248, y: -108, s: 12 },
              { x: 298, y: 18, s: 9 },
              { x: 252, y: 104, s: 11 },
              { x: -115, y: 146, s: 8 },
              { x: 118, y: 148, s: 8 },
            ].map((drop, i) => (
              <motion.span
                key={`drop-${activeIdx}-${i}`}
                initial={{ x: 0, y: 0, scale: 0.45, opacity: 0.98 }}
                animate={{ x: drop.x, y: drop.y, scale: 1.1, opacity: 0 }}
                transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden="true"
                style={{ width: drop.s, height: drop.s }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-gradient-to-br from-white via-[#dff0fc]/85 to-[#b8d7ee]/70 shadow-[0_2px_10px_rgba(130,170,205,0.45)]"
              />
            ))}

            {/* Left frosted-glass wing (original clean palette) */}
            <motion.div
              key={`wing-l-${activeIdx}`}
              initial={{ opacity: 0.55, scale: 0.94, x: 14 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="relative hidden w-36 overflow-hidden rounded-l-[1.25rem] border border-r-0 border-white/80 bg-white/75 shadow-[inset_0_0_24px_rgba(255,255,255,0.9)] backdrop-blur-xl sm:block"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,255,255,0.85) 0%, rgba(168,216,255,0.34) 28%, rgba(255,255,255,0.95) 50%, rgba(255,214,170,0.36) 72%, rgba(210,180,255,0.34) 100%)",
              }}
            >
              <div className="h-full w-full rounded-[3rem] border-[6px] border-white/90 shadow-[inset_0_0_28px_rgba(0,157,255,0.26),inset_0_0_42px_rgba(255,140,80,0.2)]" />
            </motion.div>

            {/* Crisp center media frame with fluid water reveal */}
            <motion.div
              key={`frame-${activeIdx}`}
              initial={{ scale: 0.96, boxShadow: "0 0 0 4px rgba(214,232,248,0.65), 0 24px 60px -24px rgba(140,175,205,0.35)" }}
              animate={{ scale: 1, boxShadow: "0 0 0 0px rgba(214,232,248,0), 0 24px 60px -28px rgba(0,0,0,0.22)" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-[16/10] w-full max-w-[440px] overflow-hidden border border-black/[0.06] bg-white"
            >
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={active.name}
                  initial={{ scale: 0.88, opacity: 0, filter: "blur(8px)" }}
                  animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                  exit={{ scale: 1.08, opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full"
                >
                  {active.image ? (
                    <Image
                      src={active.image}
                      alt={active.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 90vw, 440px"
                      className={
                        active.name === "IIT Madras" ||
                        active.name === "UT Austin" ||
                        active.name === "Rubin Observatory" ||
                        active.name === "MultiGP FPV"
                          ? "object-cover object-center"
                          : "bg-[#fafaf8] object-contain p-3"
                      }
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#fafaf8] p-8 text-center">
                      <span className="font-mono text-[11px] text-[#8a8a85]">
                        {active.tag}
                      </span>
                      <span className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#161615]">
                        {active.name}
                      </span>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Right frosted-glass wing (original clean palette) */}
            <motion.div
              key={`wing-r-${activeIdx}`}
              initial={{ opacity: 0.55, scale: 0.94, x: -14 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="relative hidden w-36 overflow-hidden rounded-r-[1.25rem] border border-l-0 border-white/80 bg-white/75 shadow-[inset_0_0_24px_rgba(255,255,255,0.9)] backdrop-blur-xl sm:block"
              style={{
                background:
                  "linear-gradient(235deg, rgba(255,255,255,0.85) 0%, rgba(210,180,255,0.36) 28%, rgba(255,255,255,0.95) 50%, rgba(168,216,255,0.34) 72%, rgba(255,214,170,0.34) 100%)",
              }}
            >
              <div className="h-full w-full rounded-[3rem] border-[6px] border-white/90 shadow-[inset_0_0_28px_rgba(155,75,219,0.24),inset_0_0_42px_rgba(0,157,255,0.2)]" />
            </motion.div>
          </div>

          {/* Bottom readout with smooth snap */}
          <motion.div
            key={`readout-${active.name}`}
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 text-center"
          >
            <p className="text-[12px] text-[#8a8a85]">Select research &amp; work</p>
            <h3 className="mt-1.5 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold tracking-[-0.03em] text-[#161615]">
              {active.name}
            </h3>
            <p className="mt-1 text-[12px] text-[#8a8a85]">{active.role}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
