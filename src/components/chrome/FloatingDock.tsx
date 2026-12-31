"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Home, Volume2, VolumeX, X, ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/portfolio";
import { useSound } from "@/components/chrome/SoundProvider";
import { useFocusTrap } from "@/lib/use-focus-trap";

import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";

interface FloatingDockProps {
  onOpenContact?: () => void;
  locale?: Locale;
}

export function FloatingDock({ onOpenContact, locale = "en" }: FloatingDockProps) {
  const copy = LOCALE_COPY[locale].dock;
  const MENU_ITEMS = [
    { index: "01", label: copy.home, href: localizeHref("/", locale) },
    { index: "02", label: copy.work, href: localizeHref("/work", locale) },
    { index: "03", label: copy.research, href: localizeHref("/research", locale) },
    { index: "04", label: copy.archive, href: localizeHref("/gallery", locale) },
    { index: "05", label: copy.about, href: localizeHref("/about", locale) },
    { index: "06", label: copy.contact, href: localizeHref("/contact", locale) },
  ];
  const [menuOpen, setMenuOpen] = useState(false);
  const [textPassing, setTextPassing] = useState(false);
  const dockRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { muted, toggleMute, playTick } = useSound();

  useFocusTrap(menuOpen, menuRef);

  useEffect(() => {
    const dock = dockRef.current;
    const targets = document.querySelectorAll("[data-buddy-caption], [data-dock-heading]");
    if (!dock || !targets.length) return;

    // Watch just the strip occupied by the floating controls, without polling on scroll.
    let observer: IntersectionObserver | undefined;
    const watchDock = () => {
      observer?.disconnect();
      const lowerEdge = dock.offsetTop + dock.offsetHeight + 12;
      const inset = Math.max(0, document.documentElement.clientHeight - lowerEdge);
      const passing = new Set<Element>();
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) passing.add(entry.target);
          else passing.delete(entry.target);
        }
        setTextPassing(passing.size > 0);
      }, { rootMargin: `8px 0px -${inset}px 0px` });
      for (const target of targets) observer.observe(target);
    };
    watchDock();
    window.addEventListener("resize", watchDock);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", watchDock);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {/* Minimal icon-only frosted glass pill dock */}
      <header
        ref={dockRef}
        className={`pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 motion-safe:transition-transform motion-safe:duration-150 has-focus-visible:transition-none has-focus-visible:translate-y-0 ${
          textPassing && !menuOpen ? "max-md:-translate-y-20" : ""
        }`}
      >
        <div
          className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-black/[0.06] bg-white/85 px-1.5 py-1 shadow-[0_8px_28px_-10px_rgba(0,0,0,0.14)] backdrop-blur-xl"
          role="navigation"
          aria-label="Global navigation"
        >
          <Link
            href={localizeHref("/", locale)}
            aria-label={copy.home}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#161615] transition-colors hover:bg-[#efefeb]"
          >
            <Home size={14} strokeWidth={1.9} />
          </Link>

          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={!muted}
            aria-label="Guide audio"
            title={muted ? "Enable subtle UI & mascot sounds" : "Mute UI sounds"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#161615] transition-colors hover:bg-[#efefeb]"
          >
            {muted ? (
              <VolumeX size={14} strokeWidth={1.9} />
            ) : (
              <Volume2 size={14} strokeWidth={1.9} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playTick();
              setMenuOpen((o) => !o);
            }}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#161615] transition-colors hover:bg-[#efefeb]"
          >
            {menuOpen ? (
              <X size={14} strokeWidth={1.9} />
            ) : (
              <span className="flex w-3.5 flex-col gap-[3.5px]" aria-hidden="true">
                <span className="block h-[1.5px] w-full rounded-full bg-[#161615]" />
                <span className="block h-[1.5px] w-full rounded-full bg-[#161615]" />
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Rounded floating menu drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex items-start justify-center bg-black/15 px-4 pt-20 backdrop-blur-[2px]"
          onClick={() => setMenuOpen(false)}
        >
          <div
            ref={menuRef}
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-black/[0.08] bg-white p-6 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#ebebe7] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="metal-orb h-5 w-5 rounded-full" aria-hidden="true" />
                <span className="text-[13px] font-medium text-[#8a8a85]">
                  {copy.prompt}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#8a8a85]">
                {SITE.brand}
              </span>
            </div>

            <nav className="flex flex-col" aria-label="Primary pages">
              {MENU_ITEMS.map((item) => {
                if (item.index === "06" && onOpenContact) {
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenContact();
                      }}
                      className="group flex items-baseline justify-between border-b border-[#ebebe7] py-3 text-left transition-colors last:border-b-0"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[12px] text-[#8a8a85] tabular-nums">
                          {item.index}
                        </span>
                        <span className="text-[1.65rem] font-medium tracking-[-0.02em] text-[#161615] transition-transform duration-200 group-hover:translate-x-1">
                          {item.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={18}
                        className="text-[#c6c6c0] transition-colors group-hover:text-[#161615]"
                      />
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-baseline justify-between border-b border-[#ebebe7] py-3 transition-colors last:border-b-0"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[12px] text-[#8a8a85] tabular-nums">
                        {item.index}
                      </span>
                      <span className="text-[1.65rem] font-medium tracking-[-0.02em] text-[#161615] transition-transform duration-200 group-hover:translate-x-1">
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-[#c6c6c0] transition-colors group-hover:text-[#161615]"
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#ebebe7] pt-5 text-[13px] text-[#8a8a85]">
              <a href={SITE.github} target="_blank" rel="me noopener noreferrer" className="hover:text-[#161615]">
                GitHub
              </a>
              <a href={SITE.linkedin} target="_blank" rel="me noopener noreferrer" className="hover:text-[#161615]">
                LinkedIn
              </a>
              <a href={SITE.x} target="_blank" rel="me noopener noreferrer" className="hover:text-[#161615]">
                X
              </a>
              <a href={SITE.bluesky} target="_blank" rel="me noopener noreferrer" className="hover:text-[#161615]">
                Bluesky
              </a>
              <a href={SITE.orcid} target="_blank" rel="me noopener noreferrer" className="hover:text-[#161615]">
                ORCID
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
