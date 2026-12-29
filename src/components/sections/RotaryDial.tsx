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
    image: "/images/portrait.png",
    accent: "#7c1c1c",
    tag: "EDUCATION",
  },
  {
    name: "US Army VDP",
    role: "Offensive Security Researcher · army.mil, 2026",
    year: "2026",
    accent: "#161615",
    tag: "SECURITY",
  },
  {
    name: "XY Combinator",
    role: "Director · Operations & AI Engineering, 2023 to 2026",
    year: "2023",
    accent: "#161615",
    tag: "LEADERSHIP",
  },
  {
    name: "Stealth",
    role: "Co-Founder · 950M+ Digital India, 2026",
    year: "2026",
    accent: "#161615",
    tag: "VENTURE",
  },
  {
    name: "Rubin Observatory",
    role: "NSF and DOE Citizen Scientist · Deep Field, 2026",
    year: "2026",
    accent: "#0f766e",
    tag: "ASTRONOMY",
  },
  {
    name: "MultiGP FPV",
    role: "Pilot · Callsign MANTISDARLING (#50772), 2026",
    year: "2026",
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

          {/* Center preview flanked by prismatic chromatic-glass splash wings */}
          <div className="relative flex w-full max-w-[820px] items-stretch justify-center gap-0">
            {/* Primary high-energy chromatic splash shockwave on each dial snap */}
            <motion.div
              key={`splash-${activeIdx}`}
              initial={{ scale: 0.55, opacity: 0.95 }}
              animate={{ scale: 1.95, opacity: 0 }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem]"
              style={{
                background:
                  "radial-gradient(circle, rgba(0,157,255,0.52) 0%, rgba(155,75,219,0.42) 38%, rgba(255,115,45,0.34) 68%, transparent 100%)",
                filter: "blur(26px)",
              }}
            />

            {/* Secondary crisp prismatic ripple ring */}
            <motion.div
              key={`ring-${activeIdx}`}
              initial={{ scale: 0.78, opacity: 0.9 }}
              animate={{ scale: 1.48, opacity: 0 }}
              transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 -z-10 rounded-[2rem] border-2 border-[#009dff]/55 shadow-[0_0_45px_12px_rgba(155,75,219,0.32)]"
            />

            {/* Left chromatic glass wing */}
            <motion.div
              key={`wing-l-${activeIdx}`}
              initial={{ opacity: 0.35, scale: 0.9, x: 26 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              aria-hidden="true"
              className="relative hidden w-40 overflow-hidden rounded-l-[1.35rem] border border-r-0 border-white/90 bg-white/80 shadow-[inset_0_0_28px_rgba(255,255,255,0.95)] backdrop-blur-xl sm:block md:w-44"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,255,255,0.9) 0%, rgba(0,157,255,0.42) 26%, rgba(255,255,255,0.96) 48%, rgba(255,140,60,0.42) 72%, rgba(155,75,219,0.4) 100%)",
              }}
            >
              <div className="h-full w-full rounded-[3rem] border-[6px] border-white/95 shadow-[inset_0_0_36px_rgba(0,157,255,0.42),inset_0_0_48px_rgba(255,120,50,0.34)]" />
            </motion.div>

            {/* Crisp center media frame with fluid splash reveal */}
            <motion.div
              key={`frame-${activeIdx}`}
              initial={{ scale: 0.94, boxShadow: "0 0 0 6px rgba(0,157,255,0.35), 0 28px 70px -18px rgba(155,75,219,0.45)" }}
              animate={{ scale: 1, boxShadow: "0 0 0 0px rgba(0,157,255,0), 0 24px 60px -28px rgba(0,0,0,0.22)" }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-[16/10] w-full max-w-[440px] overflow-hidden border border-black/[0.06] bg-white"
            >
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={active.name}
                  initial={{ scale: 0.84, opacity: 0, filter: "blur(10px)" }}
                  animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                  exit={{ scale: 1.1, opacity: 0, filter: "blur(8px)" }}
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
                        active.name === "IIT Madras"
                          ? "object-cover object-top grayscale"
                          : "bg-[#fafaf8] object-contain p-4"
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

            {/* Right chromatic glass wing */}
            <motion.div
              key={`wing-r-${activeIdx}`}
              initial={{ opacity: 0.35, scale: 0.9, x: -26 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              aria-hidden="true"
              className="relative hidden w-40 overflow-hidden rounded-r-[1.35rem] border border-l-0 border-white/90 bg-white/80 shadow-[inset_0_0_28px_rgba(255,255,255,0.95)] backdrop-blur-xl sm:block md:w-44"
              style={{
                background:
                  "linear-gradient(235deg, rgba(255,255,255,0.9) 0%, rgba(155,75,219,0.42) 26%, rgba(255,255,255,0.96) 48%, rgba(0,157,255,0.42) 72%, rgba(255,140,60,0.4) 100%)",
              }}
            >
              <div className="h-full w-full rounded-[3rem] border-[6px] border-white/95 shadow-[inset_0_0_36px_rgba(155,75,219,0.4),inset_0_0_48px_rgba(0,157,255,0.34)]" />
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
