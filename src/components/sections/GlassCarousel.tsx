"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import { caseStudies } from "@/data/caseStudies";
import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";
import { useMotionPreference } from "@/components/chrome/MotionProvider";
import { useSound } from "@/components/chrome/SoundProvider";

/**
 * Horizontal showcase carousel with frosted flanking previews.
 */
export function GlassCarousel({ locale = "en" }: { locale?: Locale }) {
  const { reduced } = useMotionPreference();
  const projects = caseStudies(locale);
  const copy = LOCALE_COPY[locale].workSection;
  const { playTick } = useSound();
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced || paused) return;

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % projects.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [index, reduced, paused, projects.length]);

  const prev = () => {
    setPaused(true);
    playTick();
    setIndex((i) => (i - 1 + projects.length) % projects.length);
  };
  const next = () => {
    setPaused(true);
    playTick();
    setIndex((i) => (i + 1) % projects.length);
  };

  const prevIdx = (index - 1 + projects.length) % projects.length;
  const nextIdx = (index + 1) % projects.length;
  const active = projects[index] ?? projects[0]!;
  const left = projects[prevIdx] ?? projects[0]!;
  const right = projects[nextIdx] ?? projects[0]!;

  return (
    <div className="mx-auto mt-10 w-full max-w-4xl">
      <div className="relative flex items-center justify-center gap-4 sm:gap-8">
        {/* Left blurred glass flank */}
        <button
          type="button"
          onClick={prev}
          aria-label={`Previous: ${left.title}`}
          className="hidden h-28 w-28 shrink-0 flex-col items-center justify-center rounded-[1.75rem] border border-black/[0.06] bg-[#f5f5f2]/70 opacity-55 blur-[1.5px] transition-all duration-300 hover:opacity-85 hover:blur-0 sm:flex"
        >
          <span className="font-mono text-[11px] text-[#686864]">{left.index}</span>
          <span className="mt-1 px-2 text-center text-[12px] font-medium text-[#161615]">
            {left.title}
          </span>
        </button>

        {/* Center active glass tile with subtle #c6c6c0 corner brackets */}
        <Link
          onFocus={() => setPaused(true)} onPointerEnter={e => {if(e.pointerType==="mouse")setPaused(true)}}
          href={localizeHref(`/projects/${active.slug}`, locale)}
          className="group relative flex w-full max-w-md flex-col items-center justify-between overflow-hidden rounded-[2rem] border border-black/[0.08] bg-white p-7 text-center shadow-[0_24px_60px_-28px_rgba(0,0,0,0.2)] transition-transform duration-300 hover:-translate-y-1 sm:p-9"
        >
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-3 w-3 border-l border-t border-[#c6c6c0]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-3 w-3 border-r border-t border-[#c6c6c0]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-b border-l border-[#c6c6c0]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-b border-r border-[#c6c6c0]" />
          {/* Subtle chromatic glass edge glow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full opacity-35 blur-2xl"
            style={{
              background:
                "linear-gradient(90deg, #009dff 0%, #9b4bdb 50%, #f2e97c 100%)",
            }}
          />

          <div className="relative z-10 flex w-full items-center justify-between text-[12px] text-[#686864]">
            <span className="font-mono tabular-nums">{active.index}</span>
            <span>{active.category}</span>
          </div>

          {active.image && (
            <div className="mat relative z-10 mt-5 aspect-[16/10] w-full bg-[#f5f5f2]">
              <Image
                key={active.slug} src={active.image}
                alt={`${active.title} live preview`}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 90vw, 420px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          )}

          <div className="relative z-10 my-5">
            <h3 className="text-2xl font-semibold tracking-[-0.025em] text-[#161615] sm:text-3xl">
              {active.title}
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#686864]">
              {active.subtitle}
            </p>
          </div>

          <div className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f2] px-4 py-2 text-[13px] font-medium text-[#161615] transition-colors group-hover:bg-[#161615] group-hover:text-white">
            {copy.openCaseStudy} <ArrowUpRight size={14} />
          </div>
        </Link>

        {/* Right blurred glass flank */}
        <button
          type="button"
          onClick={next}
          aria-label={`Next: ${right.title}`}
          className="hidden h-28 w-28 shrink-0 flex-col items-center justify-center rounded-[1.75rem] border border-black/[0.06] bg-[#f5f5f2]/70 opacity-55 blur-[1.5px] transition-all duration-300 hover:opacity-85 hover:blur-0 sm:flex"
        >
          <span className="font-mono text-[11px] text-[#686864]">{right.index}</span>
          <span className="mt-1 px-2 text-center text-[12px] font-medium text-[#161615]">
            {right.title}
          </span>
        </button>
      </div>

      {/* Controls */}
      <div className="mt-7 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous project"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#161615] transition-colors hover:bg-[#efefeb]"
        >
          <ArrowLeft size={15} />
        </button>
        <span className="font-mono text-[12px] text-[#686864] tabular-nums">
          {index + 1} / {projects.length}
        </span>
        <button
          type="button"
          onClick={next}
          aria-label="Next project"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#161615] transition-colors hover:bg-[#efefeb]"
        >
          <ArrowRight size={15} />
        </button>
        {!reduced && <button className="min-h-11 px-2 text-xs underline underline-offset-4" type="button" onClick={()=>setPaused(v=>!v)}>
            {paused ? {en:"Play",hi:"चलाएँ",ru:"Пуск"}[locale] : {en:"Pause",hi:"रोकें",ru:"Пауза"}[locale]}
        </button>}
      </div>
    </div>
  );
}
