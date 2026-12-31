"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/data/portfolio";
import { observePlayback } from "@/lib/observePlayback";

import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";

interface FooterMeadowProps {
  onOpenPalette: () => void;
  locale?: Locale;
}

const VIDEO_SRC = "/videos/footer-meadow.mp4";
const CROSSFADE_LEAD_SEC = 1.6;

/**
 * Compact minimal footer backed by a continuous crossfading alpine meadow video.
 * A soft luminous dark veil runs evenly across the entire video so the full
 * glowing scenery shines through while all footer text stays sharp and readable.
 */
export function FooterMeadow({ onOpenPalette, locale = "en" }: FooterMeadowProps) {
  const copy = LOCALE_COPY[locale].footer;
  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);
  const [activeLayer, setActiveLayer] = useState<"a" | "b">("a");
  const swappingRef = useRef(false);

  useEffect(() => {
    const a = videoARef.current;
    const b = videoBRef.current;
    if (!a || !b) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let active = a;
    let playing = false;
    const stop = observePlayback(a, enabled => {
      playing = enabled;
      if (!enabled) {
        a.pause();
        b.pause();
      } else if (!prefersReduced || !active.ended) {
        void active.play().catch(() => {});
      }
    });
    if (prefersReduced) return stop;

    let swapTimer: number | null = null;

    const makeHandler = (
      current: HTMLVideoElement,
      next: HTMLVideoElement,
      nextKey: "a" | "b",
    ) => {
      return () => {
        if (!playing || current !== active || !current.duration || swappingRef.current) return;
        const remaining = current.duration - current.currentTime;
        // Buffer the other layer before the existing crossfade begins.
        if (remaining <= CROSSFADE_LEAD_SEC + 3 && next.preload === "none") {
          next.preload = "auto";
        }
        if (remaining <= CROSSFADE_LEAD_SEC && remaining > 0) {
          swappingRef.current = true;
          active = next;
          next.currentTime = 0;
          void next.play().catch(() => {});
          setActiveLayer(nextKey);
          if (swapTimer !== null) window.clearTimeout(swapTimer);
          swapTimer = window.setTimeout(() => {
            current.pause();
            swappingRef.current = false;
            swapTimer = null;
          }, CROSSFADE_LEAD_SEC * 1000 + 120);
        }
      };
    };

    const onTimeA = makeHandler(a, b, "b");
    const onTimeB = makeHandler(b, a, "a");

    a.addEventListener("timeupdate", onTimeA);
    b.addEventListener("timeupdate", onTimeB);
    return () => {
      stop();
      swappingRef.current = false;
      if (swapTimer !== null) window.clearTimeout(swapTimer);
      a.removeEventListener("timeupdate", onTimeA);
      b.removeEventListener("timeupdate", onTimeB);
    };
  }, []);

  return (
    <footer className="relative overflow-hidden border-t border-black/[0.06] bg-[#141714] py-11 sm:py-12">
      {/* Dual-layer continuous crossfade video */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <video
          ref={videoARef}
          muted
          playsInline
          preload="none"
          className={`absolute inset-0 h-full w-full scale-[1.03] object-cover object-center brightness-[0.82] saturate-[1.12] transition-opacity duration-[1600ms] ease-in-out ${
            activeLayer === "a" ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={VIDEO_SRC} type="video/mp4" />
        </video>
        <video
          ref={videoBRef}
          muted
          playsInline
          preload="none"
          className={`absolute inset-0 h-full w-full scale-[1.03] object-cover object-center brightness-[0.82] saturate-[1.12] transition-opacity duration-[1600ms] ease-in-out ${
            activeLayer === "b" ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={VIDEO_SRC} type="video/mp4" />
        </video>

        {/* Even dark-frosted fading veil across the whole scenery */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.14) 0%, rgba(18,22,18,0.44) 55%, rgba(10,12,10,0.68) 100%)",
          }}
        />
        {/* Soft luminous white glow kissing the edges */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(12,14,12,0.18) 38%, rgba(8,10,8,0.42) 100%)",
          }}
        />
      </div>

      {/* Clean minimal footer row matching the previous layout */}
      <div className="wrap relative z-10 flex flex-wrap items-center justify-between gap-4 text-[13px] text-white/90">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
          <span className="font-medium text-white">© 2026 {SITE.name}</span>
          <Link href={localizeHref("/about", locale)} className="transition-colors hover:text-white">
            {copy.about}
          </Link>
          <Link href={localizeHref("/research", locale)} className="transition-colors hover:text-white">
            {copy.research}
          </Link>
          <Link href={localizeHref("/contact", locale)} className="transition-colors hover:text-white">
            {copy.contact}
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={SITE.github}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#161615]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
            </svg>
          </a>
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open interactive command palette (Cmd+K or Ctrl+K)"
            className="rounded-full border border-white/25 bg-black/30 px-3.5 py-1.5 font-mono text-[12px] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#161615]"
          >
            $ npx start @mantisdarling
          </button>
        </div>
      </div>
    </footer>
  );
}
