"use client";

import { usePathname } from "next/navigation";
import { motion, useScroll } from "framer-motion";
import { useMotionPreference } from "./MotionProvider";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Home, Volume2, VolumeX, X, ArrowUpRight } from "lucide-react";
import { SITE } from "@/data/portfolio";
import { useSound } from "@/components/chrome/SoundProvider";
import { useFocusTrap } from "@/lib/use-focus-trap";

import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";

interface FloatingDockProps {
  onSearch?: () => void;
  onOpenContact?: () => void;
  locale?: Locale;
}

export function FloatingDock({ onSearch, onOpenContact, locale = "en" }: FloatingDockProps) {
  const { reduced, toggle } = useMotionPreference();
  const { scrollYProgress } = useScroll();
  const pathname = usePathname();
  const route = pathname.replace(/^\/(en|hi|ru)(?=\/|$)/, "") || "/";
  const copy = LOCALE_COPY[locale].dock;
  const MENU_ITEMS = [
    { index: "01", label: copy.home, href: localizeHref("/", locale) },
    { index: "02", label: copy.work, href: localizeHref("/work", locale) },
    { index: "03", label: copy.research, href: localizeHref("/research", locale) },
    { index: "04", label: copy.archive, href: localizeHref("/gallery", locale) },
    { index: "05", label: copy.about, href: localizeHref("/about", locale) },
    { index: "06", label: "CV", href: localizeHref("/cv", locale) },
    { index: "07", label: copy.contact, href: localizeHref("/contact", locale) },
  ];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { muted, toggleMute, playTick } = useSound();

  useFocusTrap(menuOpen, menuRef);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const bar = header.current;
    if (!bar || menuOpen) return;
    let last = window.scrollY;
    let delta = 0;
    function scroll() {
      const y = Math.max(0, window.scrollY);
      const dy = y - last;
      last = y;
      if (delta * dy < 0) delta = 0;
      delta += dy;
      if (y < 76 || delta < -12) bar?.toggleAttribute("data-away", false);
      else if (delta > 36) bar?.toggleAttribute("data-away", true);
    }
    window.addEventListener("scroll", scroll, {passive: true});
    return () => {
      window.removeEventListener("scroll", scroll);
      bar.removeAttribute("data-away");
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-[#527387]" style={{ scaleX: scrollYProgress }} />
      {/* Minimal icon-only frosted glass pill dock */}
      <header ref={header} className="site-dock pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <div
          className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-black/[0.06] bg-white/85 px-1.5 py-1 shadow-[0_8px_28px_-10px_rgba(0,0,0,0.14)] backdrop-blur-xl"
          role="navigation"
          aria-label="Global navigation"
        >
          <Link
            href={localizeHref("/", locale)}
            aria-label={copy.home}
            className="inline-flex size-10 items-center justify-center rounded-full text-[#161615] transition-colors hover:bg-[#efefeb]"
          >
            <Home size={14} strokeWidth={1.9} />
          </Link>

          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={!muted}
            aria-label="Guide audio"
            title={muted ? "Enable subtle UI & mascot sounds" : "Mute UI sounds"}
            className="inline-flex size-10 items-center justify-center rounded-full text-[#161615] transition-colors hover:bg-[#efefeb]"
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
            className="inline-flex size-10 items-center justify-center rounded-full text-[#161615] transition-colors hover:bg-[#efefeb]"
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
            className="w-full max-w-lg max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[1.75rem] border border-black/[0.08] bg-white p-6 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-[#ebebe7] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="metal-orb h-5 w-5 rounded-full" aria-hidden="true" />
                <span className="text-[13px] font-medium text-[#686864]">
                  {copy.prompt}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#686864]">
                {SITE.brand}
              </span>
            </div>

            <nav className="flex flex-col" aria-label="Primary pages">
              {MENU_ITEMS.map((item) => {
                if (item.index === "07" && onOpenContact) {
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenContact();
                      }}
                      className="group flex items-baseline justify-between border-b border-[#ebebe7] py-2 text-left transition-colors last:border-b-0"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[12px] text-[#686864] tabular-nums">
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
                    aria-current={pathname === item.href || (item.index === "02" && route.startsWith("/projects/")) ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-baseline justify-between border-b border-[#ebebe7] py-2 transition-colors last:border-b-0 aria-[current=page]:text-[#356982]"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[12px] text-[#686864] tabular-nums">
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
            <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px]">
              {(["en", "hi", "ru"] as const).map(lang => (
                <Link key={lang} lang={lang} aria-current={lang === locale ? "true" : undefined}
                  className="rounded-full px-2 py-1.5 aria-[current=true]:bg-[#e6eff2]" href={localizeHref(route,lang)}
                  onClick={() => setMenuOpen(false)}>{{ en: "English", hi: "हिन्दी", ru: "Русский" }[lang]}</Link>
              ))}
              <button type="button" aria-pressed={reduced} className="rounded-full border px-3 py-2 aria-pressed:bg-[#161615] aria-pressed:text-white" onClick={toggle}>
                {{en:"Reduce motion",hi:"गति कम करें",ru:"Меньше анимации"}[locale]}
              </button>
              {onSearch && <button type="button" className="rounded-full border px-3 py-2" onClick={() => {setMenuOpen(false);onSearch();}}>
                {{en:"Search",hi:"खोज",ru:"Поиск"}[locale]} · Ctrl / ⌘ K
              </button>}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#ebebe7] pt-5 text-[13px] text-[#686864]">
              <a href={SITE.github} target="_blank" rel="noopener noreferrer" className="hover:text-[#161615]">
                GitHub
              </a>
              <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#161615]">
                LinkedIn
              </a>
              <a href={SITE.x} target="_blank" rel="noopener noreferrer" className="hover:text-[#161615]">
                X
              </a>
              <a href={SITE.bluesky} target="_blank" rel="noopener noreferrer" className="hover:text-[#161615]">
                Bluesky
              </a>
              <a href={SITE.orcid} target="_blank" rel="noopener noreferrer" className="hover:text-[#161615]">
                ORCID
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
