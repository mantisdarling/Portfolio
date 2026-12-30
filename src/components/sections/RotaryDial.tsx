"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import { mountRotaryDial } from "./rotaryDialMotion";
import { useMotionPreference } from "@/components/chrome/MotionProvider";
import { BuddySeat } from "@/components/chrome/ChromeMascot";
import { useSound } from "@/components/chrome/SoundProvider";
import { LOCALE_COPY, type Locale } from "@/data/locales";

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

const ITEM_STEP_DEG = 360 / DIAL_ORGS.length;
const TOTAL_TICKS = 160;

export function RotaryDial({ locale = "en" }: { locale?: Locale }) {
  const { reduced } = useMotionPreference();
  const copy = LOCALE_COPY[locale].dial;
  const { playTick } = useSound();
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const selected = useRef(0);
  const rotation = useMotionValue(0);

  useEffect(() => {
    const section = wrapperRef.current;
    const stage = stageRef.current;
    const wheel = wheelRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !wheel || !canvas) return;
    return mountRotaryDial({
      section,
      stage,
      wheel,
      canvas,
      reduced,
      step: ITEM_STEP_DEG * Math.PI / 180,
      count: DIAL_ORGS.length,
      rotate: (degrees) => rotation.set(degrees),
      select: (index) => {
        if (index === selected.current) return;
        selected.current = index;
        setActiveIdx(index);
        playTick();
      },
    });
  }, [playTick, rotation, reduced]);

  const active = DIAL_ORGS[activeIdx] ?? DIAL_ORGS[0]!;

  return (
    <section
      ref={wrapperRef}
      id="dial"
      className={reduced ? "relative h-[max(36rem,78svh,min(100vw,48rem))] md:h-[max(40rem,100svh)] bg-white" : "relative h-[225svh] bg-white md:h-[320svh]"}
      aria-label={copy.selectLabel}
    >
      <a href="#after-dial" className="absolute left-3 top-3 z-30 rounded-full bg-white px-3 py-2 text-xs shadow-sm">
        {{ en: "Skip dial ↓", hi: "आगे बढ़ें ↓", ru: "Пропустить ↓" }[locale]}
      </a>
      <div ref={stageRef} className="sticky top-0 h-[max(36rem,78svh,min(100vw,48rem))] md:h-[max(40rem,100svh)] overflow-clip bg-white max-md:[container-type:inline-size] [--clearance:40px] max-md:[--clearance:30px] max-md:[--radius:min(39cqw,50cqw_-_47px,max(110px,27svh),218px)] max-md:[--rim:clamp(118px,calc(50svh_-_44cqw_-_48px),min(18svh,164px))] md:[--rim:clamp(134px,12.5svh,148px)]">
        <div
          ref={wheelRef}
          data-wheel=""
          // Keep the rotation origin at the true center and leave room for spray above the rim.
          className="absolute left-1/2 top-[var(--rim)] size-[calc(2*var(--radius))] md:size-[clamp(1200px,140vw,1480px)] -translate-x-1/2 [clip-path:inset(-112px_-112px_50%)] bg-[#f5f5f2] cursor-grab touch-pan-y select-none rounded-full focus-visible:outline-2 focus-visible:outline-[#6e8998] active:cursor-grabbing"
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label={copy.selectLabel}
            aria-valuemin={1}
            aria-valuemax={DIAL_ORGS.length}
            aria-valuenow={activeIdx + 1}
            aria-valuetext={active.name}
            className="pointer-events-none absolute left-1/2 -top-4 z-10 size-8 -translate-x-1/2 rounded-full"
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -top-[112px] -translate-x-1/2"
          />
          <motion.div
            style={{ rotate: rotation }}
            className="relative h-full w-full rounded-full shadow-[inset_0_1px_0_rgba(0,0,0,0.03)]"
          >
            {/* Perimeter ticks aligned with each project */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full max-md:scale-[0.975]"
              viewBox="0 0 1000 1000"
            >
              {Array.from({ length: TOTAL_TICKS }).map((_, i) => {
                const a = (i * 360) / TOTAL_TICKS;
                const rad = ((a - 90) * Math.PI) / 180;
                const rOuter = 490;
                const rInner = i % 4 === 0 ? 478 : 483;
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
                    className="max-md:[stroke-width:2.75]"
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
                    className="absolute bottom-0 flex flex-col items-center gap-1 max-md:gap-0.5"
                    style={{
                      transform: "translateY(calc(100% + var(--clearance))) rotate(180deg)",
                    }}
                  >
                    <span
                      className={`block h-2 max-md:h-1.5 w-[1.25px] transition-colors duration-200 ${
                        isSelected ? "bg-[#161615]" : "bg-[#8a8a85]"
                      }`}
                    />
                    <span
                      className={`whitespace-nowrap text-[clamp(9px,2.65vw,12px)] leading-[14px] tracking-[-0.01em] transition-colors duration-200 md:text-[13px] ${
                        isSelected
                          ? "font-medium text-[#161615]"
                          : "font-normal text-[#686864]"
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
        <div className="dial-content pointer-events-none absolute inset-x-0 top-[var(--rim)] md:top-[calc(var(--rim)+clamp(42px,8svh,96px))] z-20 flex flex-col items-center px-4">
          {/* Inline Buddy seat inside the dome */}
          <BuddySeat
            id="dial"
            size={68}
            line={copy.buddyLine}
            className="dial-guide max-md:h-[var(--radius)] max-md:w-[calc(1.63*var(--radius))] max-md:justify-center max-md:pt-[calc(0.25*var(--radius))] max-md:[&>p]:text-[clamp(8px,calc(var(--radius)*0.06),11px)] md:mb-[clamp(12px,3svh,32px)]"
          />

          <div className="dial-preview relative flex w-full max-md:w-[calc(2*var(--radius))] max-w-[780px] items-stretch justify-center gap-0">
            <div
              aria-hidden="true"
              className="relative hidden w-36 overflow-hidden rounded-l-[1.25rem] border border-r-0 border-white/80 bg-white/75 shadow-[inset_0_0_24px_rgba(255,255,255,0.9)] backdrop-blur-xl md:block"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,255,255,0.85) 0%, rgba(168,216,255,0.34) 28%, rgba(255,255,255,0.95) 50%, rgba(255,214,170,0.36) 72%, rgba(210,180,255,0.34) 100%)",
              }}
            >
              <div className="h-full w-full rounded-[3rem] border-[6px] border-white/90 shadow-[inset_0_0_28px_rgba(0,157,255,0.26),inset_0_0_42px_rgba(255,140,80,0.2)]" />
            </div>

            <div className="dial-window relative aspect-[16/10] w-full max-md:rounded-b-2xl md:max-w-[min(440px,53svh)] overflow-hidden border border-black/[0.06] bg-[#fafaf8] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.22)]">
              {DIAL_ORGS.map((org, idx) => {
                const visible = idx === activeIdx;
                const cover = ["IIT Madras", "UT Austin", "Rubin Observatory", "MultiGP FPV"].includes(org.name);
                return (
                  <div key={org.name} aria-hidden={!visible}
                    className={visible ? "dial-frame absolute inset-0" : "invisible absolute inset-0"}>
                    {org.image ? (
                      <Image
                        src={org.image}
                        alt={org.name}
                        fill
                        sizes="(max-width: 480px) 90vw, 440px"
                        className={cover ? "object-cover" : "bg-[#fafaf8] object-contain p-3"}
                      />
                    ) : (
                      <div className="grid h-full place-items-center">{org.name}</div>
                    )}
                  </div>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="relative hidden w-36 overflow-hidden rounded-r-[1.25rem] border border-l-0 border-white/80 bg-white/75 shadow-[inset_0_0_24px_rgba(255,255,255,0.9)] backdrop-blur-xl md:block"
              style={{
                background:
                  "linear-gradient(235deg, rgba(255,255,255,0.85) 0%, rgba(210,180,255,0.36) 28%, rgba(255,255,255,0.95) 50%, rgba(168,216,255,0.34) 72%, rgba(255,214,170,0.34) 100%)",
              }}
            >
              <div className="h-full w-full rounded-[3rem] border-[6px] border-white/90 shadow-[inset_0_0_28px_rgba(155,75,219,0.24),inset_0_0_42px_rgba(0,157,255,0.2)]" />
            </div>
          </div>

          <div className="dial-info mt-[clamp(12px,3svh,28px)] text-center">
            <p className="text-[12px] text-[#686864]">{copy.selectLabel}</p>
            <div className="mt-1 flex items-center justify-center gap-2 sm:gap-4">
              <button type="button" data-dial-step="-1"
                className="pointer-events-auto size-11 shrink-0 rounded-full border border-black/15 text-xl hover:bg-white focus-visible:ring-2 disabled:opacity-30"
                aria-label={{en:"Previous entry",hi:"पिछली प्रविष्टि",ru:"Предыдущая запись"}[locale]} disabled={activeIdx===0}>←</button>
              <h3 className="w-[min(52vw,20rem)] text-balance text-[clamp(1.1rem,5vw,1.9rem)] font-semibold leading-tight tracking-[-0.03em] text-[#161615]">
                {active.name}
              </h3>
              <button type="button" data-dial-step="1"
                className="pointer-events-auto size-11 shrink-0 rounded-full border border-black/15 text-xl hover:bg-white focus-visible:ring-2 disabled:opacity-30"
                aria-label={{en:"Next entry",hi:"अगली प्रविष्टि",ru:"Следующая запись"}[locale]} disabled={activeIdx===DIAL_ORGS.length-1}>→</button>
            </div>
            <p className="mt-1 text-[13px] text-[#686864]">{active.role}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
