"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { observePlayback } from "@/lib/observePlayback";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";

/**
 * Full-bleed Bento visual showcase using project screenshots, public-domain
 * NASA media, and custom UI tiles.
 */
export function BentoShowcase({ locale = "en" }: { locale?: Locale }) {
  const copy = LOCALE_COPY[locale].bento;
  const grid = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!grid.current) return;
    const cleanups = Array.from(grid.current.querySelectorAll("video"), video =>
      observePlayback(video, playing => {
        if (playing) void video.play().catch(() => {});
        else video.pause();
      }),
    );
    return () => cleanups.forEach(cleanup => cleanup());
  }, []);
  return (
    <section
      ref={grid}
      className="relative w-full overflow-hidden bg-white py-10"
      data-mascot-seat="reel"
      aria-label="Visual and UI showcase grid"
    >
      {/* Full-bleed 5-column responsive bento matching the reference composition */}
      <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-3.5 px-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4 lg:px-5">
        {/* Column 1 */}
        <div className="flex flex-col gap-3.5 lg:gap-4">
          <div className="flex aspect-[4/3] items-center justify-center rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-5">
            <div className="text-center">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8a8a85]">
                OSSU · IITM
              </span>
              <p className="mt-1.5 text-lg font-semibold tracking-[-0.02em] text-[#161615]">
                {copy.osFromScratch}
              </p>
            </div>
          </div>

          <Link
            href={localizeHref("/projects/techfest-iitb-parallax", locale)}
            className="group relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-3"
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <Image
                src="/images/projects/techfest-parallax.png"
                alt="Techfest IITB 3D WebGL Manga Parallax"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 50vw, 320px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>

          <div className="flex aspect-square flex-col justify-between rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-4">
            <div className="flex h-full flex-col justify-between rounded-2xl bg-white p-4 shadow-sm">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#8a8a85]">
                  REPLICATHON
                </p>
                <p className="mt-1 text-3xl font-medium tracking-tight text-[#161615] tabular-nums">
                  100<span className="text-sm text-[#8a8a85]">/100</span>
                </p>
              </div>
              <p className="text-[11px] leading-snug text-[#8a8a85]">
                Production systems rebuilt from scratch under sprint limits.
              </p>
              <span className="inline-block w-fit rounded-full border border-black/[0.08] px-2.5 py-0.5 text-[10px] font-medium text-[#161615]">
                IIT Madras · 2026
              </span>
            </div>
          </div>
        </div>

        {/* Column 2 */}
        <div className="flex flex-col gap-3.5 lg:gap-4">
          <div className="flex aspect-square flex-col justify-between rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-5">
            <div className="flex items-center justify-between text-[11px] text-[#8a8a85]">
              <span className="font-mono">TACC / HETDEX</span>
              <span className="h-2 w-2 rounded-full bg-[#161615]" />
            </div>
            <div>
              <p className="font-mono text-3xl font-medium tracking-tight text-[#161615] tabular-nums">
                2.2B<span className="text-sm text-[#8a8a85]"> mi</span>
              </p>
              <p className="mt-1 text-[12px] text-[#8a8a85]">
                NASA Dragonfly · Titan
              </p>
            </div>
            <div className="rounded-full bg-[#161615] py-2 text-center text-[11px] font-medium text-white">
              {copy.empiricalResearch}
            </div>
          </div>

          <Link
            href={localizeHref("/projects/idiot-box", locale)}
            className="group relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-3"
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <Image
                src="/images/projects/idiot-box.png"
                alt="Idiot Box Desktop IDE"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 50vw, 320px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>

          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#0d0d0d]">
            <video
              muted
              loop
              playsInline
              preload="none"
              aria-label="MultiGP FPV aerial flight footage"
              className="h-full w-full object-cover opacity-95"
            >
              <source src="/videos/arctic-drone.mp4" type="video/mp4" />
            </video>
          </div>
        </div>

        {/* Column 3 (Center wide hero centerpiece card) */}
        <div className="col-span-2 flex flex-col gap-3.5 sm:col-span-1 lg:gap-4">
          <div className="rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-4">
            <div className="rounded-xl border border-black/[0.05] bg-white p-3.5 shadow-sm">
              <p className="font-mono text-[10px] text-[#8a8a85]">
                MANTISDARLING · JUST NOW
              </p>
              <p className="mt-1 text-[13px] font-medium text-[#161615]">
                {copy.kernelNote}
              </p>
              <div className="mt-2.5 flex gap-1.5">
                <span className="rounded bg-[#f5f5f2] px-2 py-0.5 font-mono text-[10px] text-[#161615]">
                  C / ASM
                </span>
                <span className="rounded bg-[#f5f5f2] px-2 py-0.5 font-mono text-[10px] text-[#161615]">
                  QEMU
                </span>
              </div>
            </div>
          </div>

          {/* Wide signature white card with barcode/spectrum graphic */}
          <Link
            href={localizeHref("/projects/neurosched", locale)}
            className="group flex flex-1 flex-col items-center justify-between rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-6 text-center transition-colors hover:bg-[#efefeb]"
          >
            <div className="flex w-full items-center justify-between font-mono text-[10px] text-[#8a8a85]">
              <span>01 / NEUROSCHED</span>
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>

            {/* Crisp vector spectral barcode / scheduler pulse */}
            <div className="my-6 flex h-12 items-center gap-[3px]" aria-hidden="true">
              {[18, 32, 24, 44, 28, 38, 20, 46, 30, 22, 40, 26, 34, 18, 42, 24, 30, 16].map(
                (h, i) => (
                  <motion.span
                    key={i}
                    animate={{ scaleY: [0.85, 1.12, 0.85] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      delay: i * 0.08,
                      ease: "easeInOut",
                    }}
                    style={{ height: h }}
                    className="w-[2px] rounded-full bg-[#161615]"
                  />
                ),
              )}
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-black/[0.06] bg-white">
              <Image
                src="/images/projects/neurosched.png"
                alt="NeuroSched OS"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 360px"
                className="object-cover object-top"
              />
            </div>
          </Link>

          <Link
            href={localizeHref("/projects/wonderbroadcast", locale)}
            className="group relative aspect-[16/10] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-3"
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <Image
                src="/images/projects/wonderbroadcast.png"
                alt="wonderBroadcast Studio"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 360px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>
        </div>

        {/* Column 4 */}
        <div className="flex flex-col gap-3.5 lg:gap-4">
          <div className="rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-2.5 sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1 rounded-full bg-[#161615] px-2.5 py-1.5 text-[10px] text-white sm:px-3.5 sm:py-2 sm:text-[11px]">
              <span className="flex items-center gap-1.5 whitespace-nowrap sm:gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#dc2f02]" />
                FPV · #50772
              </span>
              <span className="font-mono text-white/70">MULTIGP</span>
            </div>
          </div>

          <div className="flex aspect-[3/4] flex-col justify-between rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-3">
            <div className="relative flex-1 overflow-hidden rounded-xl bg-[#0d0d0d]">
              <video
                muted
                loop
                playsInline
                preload="none"
                aria-label="Autonomous systems visual study"
                className="h-full w-full object-cover opacity-95"
              >
                <source src="/videos/space-city.mp4" type="video/mp4" />
              </video>
            </div>

            <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
              <Image
                src="/images/nasa-dragonfly.jpg"
                alt="NASA Dragonfly Boarding Pass"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 50vw, 320px"
                className="object-contain p-1.5"
              />
            </div>
          </div>
        </div>

        {/* Column 5 */}
        <div className="hidden flex-col gap-3.5 lg:flex lg:gap-4">
          <Link
            href={localizeHref("/projects/her-story", locale)}
            className="group relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-3"
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <Image
                src="/images/projects/her-story.png"
                alt="her-story Investigation Game"
                fill
                loading="lazy"
                sizes="320px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </Link>

          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#f5f5f2] p-3">
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#0d0d0d]">
              <Image
                src="/images/genz-mun-delegate-badge.jpg"
                alt="GENZ III MUN 2026 Delegate of New Zealand & UNICEF badge"
                fill
                loading="lazy"
                sizes="320px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] border border-black/[0.04] bg-[#0d0d0d]">
            <video
              muted
              loop
              playsInline
              preload="none"
              aria-label="FPV drone racing time trial footage"
              className="h-full w-full object-cover opacity-95"
            >
              <source src="/videos/clip-jumpshare.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      {/* Bottom floating pill caption */}
      <div className="mt-6 flex justify-center px-4">
        <div className="inline-flex items-center gap-3 rounded-full border border-black/[0.06] bg-white/95 px-5 py-2.5 text-[13px] text-[#161615] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.2)] backdrop-blur-xl">
          <span>{copy.archivePill}</span>
          <Link
            href={localizeHref("/gallery", locale)}
            className="rounded-full bg-[#f5f5f2] px-3 py-1 text-[12px] font-medium text-[#161615] transition-colors hover:bg-[#161615] hover:text-white"
          >
            {copy.openArchive}
          </Link>
        </div>
      </div>
    </section>
  );
}
