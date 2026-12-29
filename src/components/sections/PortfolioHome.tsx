"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { BuddySeat, ChromeMascot } from "@/components/chrome/ChromeMascot";
import { CommandPalette } from "@/components/chrome/CommandPalette";
import { ContactModal } from "@/components/chrome/ContactModal";
import { MetalButton } from "@/components/ui/MetalButton";
import { ScrubStatement } from "@/components/ui/ScrubStatement";
import { GlassCarousel } from "@/components/sections/GlassCarousel";
import { BentoShowcase } from "@/components/sections/BentoShowcase";
import { OrgsLogoWall } from "@/components/sections/OrgsLogoWall";
import { RotaryDial } from "@/components/sections/RotaryDial";
import { FooterMeadow } from "@/components/sections/FooterMeadow";
import { FIELD_NOTES, SITE } from "@/data/portfolio";

const HERO_STATS = [
  { label: "Years administering systems", value: "6+" },
  { label: "Active research & roles", value: "09" },
  { label: "Licenses & certifications", value: "13" },
  { label: "MultiGP FPV callsign", value: "#50772" },
];

const EXPLORE_CARDS = [
  {
    title: "Work",
    subtitle: "5 tracks · 30+ affiliations",
    desc: "Case studies across HETDEX spectral research, agentic AI, offensive security, stealth ventures, and open-source systems.",
    tags: ["HETDEX", "RAG", "DoD VDP"],
    href: "/work",
    image: "/images/nasa-dragonfly.jpg",
  },
  {
    title: "Archive",
    subtitle: "Mission passes & credentials",
    desc: "Visual archive of NASA Dragonfly, UNICEF UNGDS MUN 2026, Delegate of New Zealand CSW, and research artifacts.",
    tags: ["NASA", "UNICEF", "MUN"],
    href: "/gallery",
    image: "/images/unicef-ungds-mun-2026.jpg",
  },
  {
    title: "Research",
    subtitle: "AI, security & policy",
    desc: "Empirical research, published writing on human agency in AI, and ongoing explorations toward a proprietary OS.",
    tags: ["TACC", "AI Ethics", "Rubin"],
    href: "/research",
    image: "/images/genz-mun-delegate-badge.jpg",
  },
  {
    title: "About",
    subtitle: "Education, awards & FPV",
    desc: "IIT Madras Data Science, OSSU CS track, Replicathon Star Performer, certifications, and MultiGP drone racing.",
    tags: ["IITM", "OSSU", "FPV"],
    href: "/about",
    image: "/images/portrait.png",
  },
];

export function PortfolioHome() {
  const [contactOpen, setContactOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [noteIdx, setNoteIdx] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeNote = FIELD_NOTES[noteIdx] ?? FIELD_NOTES[0]!;

  const prevNote = () =>
    setNoteIdx((i) => (i - 1 + FIELD_NOTES.length) % FIELD_NOTES.length);
  const nextNote = () => setNoteIdx((i) => (i + 1) % FIELD_NOTES.length);

  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock onOpenContact={() => setContactOpen(true)} />

      <main>
        {/* Hero */}
        <section className="wrap grid min-h-[100svh] grid-cols-1 grid-rows-[auto_1fr_auto] gap-8 pb-10 pt-24 sm:grid-cols-[1fr_auto] sm:pt-28">
          {/* Top-left: circular portrait + greeting */}
          <div className="flex items-start gap-4" data-mascot-seat="hero">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-black/[0.06] bg-[#efefeb]">
              <Image
                src="/images/portrait.png"
                alt={SITE.name}
                fill
                sizes="48px"
                className="object-cover object-top grayscale"
                priority
              />
            </div>
            <div>
              <h1 className="text-[clamp(1.25rem,2.1vw,1.6rem)] font-medium leading-[1.2] tracking-[-0.022em] text-[#161615]">
                Hello, I&apos;m Harṣẖit.
                <br />
                <span className="text-[#8a8a85]">
                  I research and build systems.
                </span>
              </h1>
              <p className="mt-1.5 text-[12px] text-[#8a8a85]">
                Also known as {SITE.brand} · {SITE.location}
              </p>
            </div>
          </div>

          <div className="hidden sm:block" />

          {/* Middle row: Hero seat where Darling introduces himself */}
          <div className="flex flex-col items-center justify-center py-6 sm:col-span-2">
            <BuddySeat
              id="hero"
              size={148}
              align="stack"
              line="Namaste, I'm Darling, Keeper of Records & Research! A guardian of memory and inquiry alike, I walk with you from page to page, because wisdom deepens only when it is witnessed together!"
            />
          </div>

          {/* Bottom-left: bio + liquid-metal Contact CTA */}
          <div className="max-w-[36ch] space-y-5 self-end">
            <p className="text-[14px] leading-[1.6] text-[#161615]">
              Data Science major at IIT Madras with a self-directed CS track
              through OSSU. Affiliated Researcher at UT Austin (HETDEX &amp; TACC),
              exploring where AI, cybersecurity, privacy, and law meet.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <MetalButton onClick={() => setContactOpen(true)}>
                Contact
              </MetalButton>
              <Link
                href="/work"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#161615] transition-colors hover:text-[#8a8a85]"
              >
                See the work <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Bottom-right: feature card + tabular-nums stats */}
          <div className="w-full space-y-4 self-end sm:w-[22rem]">
            <a
              href={SITE.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bounce-card flex items-start justify-between gap-3 rounded-2xl p-4"
            >
              <div>
                <p className="text-[11px] font-medium text-[#8a8a85]">
                  Featured writing · Jul 2026
                </p>
                <p className="mt-1 text-[13px] font-medium leading-snug text-[#161615]">
                  Ethical Implications &amp; Human Agency in the Age of AI
                </p>
              </div>
              <ArrowUpRight size={16} className="mt-0.5 shrink-0 text-[#8a8a85]" />
            </a>

            <div className="divide-y divide-[#ebebe7] border-y border-[#ebebe7] text-[13px]">
              {HERO_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-[#8a8a85]">{stat.label}</span>
                  <span className="font-mono font-medium text-[#161615] tabular-nums">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 01: Research and building */}
        <section className="moment border-t border-[#ebebe7]">
          <div className="wrap flex flex-col items-center text-center">
            <BuddySeat
              id="work"
              size={66}
              line="NeuroSched, Idiot Box, wonderBroadcast. He sleeps... theoretically."
              className="mb-8"
            />

            <div className="metal-orb mb-6 h-16 w-16 rounded-[1.25rem]" />

            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
              <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] text-[#161615] tabular-nums">
                01
              </span>
              <span>Research &amp; building</span>
            </div>

            <GlassCarousel />

            <p className="mt-10 max-w-[46ch] text-[15px] leading-[1.65] text-[#8a8a85]">
              From HETDEX spectral data at UT Austin and agentic RAG pipelines at
              SkillMe to offensive security research under the U.S. DoD VDP. Most
              of what I build lives out in the open as a working notebook.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <span className="rounded-full bg-[#f2e6fc] px-3.5 py-1.5 text-[12px] font-medium text-[#9b4bdb]">
                Replicathon Star Performer · IIT Madras · NASA &amp; Rubin Citizen Scientist
              </span>
            </div>
          </div>
        </section>

        {/* Section 02: Scroll-scrubbed statement */}
        <section className="moment flex min-h-[85svh] flex-col items-center justify-center bg-white" data-mascot-seat="statement">
          <div className="wrap flex flex-col items-center gap-10">
            <ScrubStatement text="Long term, I'm working toward building a proprietary operating system where AI, security, and human agency stay under the hood and in your hands." />

            <a
              href={SITE.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bounce-card inline-flex max-w-md items-center gap-4 rounded-2xl p-4"
            >
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#efefeb]">
                <Image
                  src="/images/portrait.png"
                  alt="Article author"
                  fill
                  loading="lazy"
                  sizes="48px"
                  className="object-cover object-top grayscale"
                />
              </div>
              <div className="text-left">
                <p className="text-[13px] font-medium text-[#161615]">
                  Ethical Implications and Human Agency in AI
                </p>
                <p className="text-[12px] text-[#8a8a85]">
                  Published on LinkedIn Pulse · Read essay ↗
                </p>
              </div>
            </a>
          </div>
        </section>

        {/* Section 03: Bento showcase */}
        <BentoShowcase />

        {/* Section 04: Rotary dial */}
        <RotaryDial />

        {/* Section 05: Organizations wall */}
        <section className="moment border-t border-[#ebebe7]" data-mascot-seat="orgs">
          <div className="wrap flex flex-col items-center text-center">
            {/* Buddy seat above the logo wall */}
            <BuddySeat
              id="orgs"
              size={70}
              align="right"
              line="Thirty organizations & technologies. He'd like you to know he's very humble about it."
              className="mb-12"
            />

            <p className="text-[12px] font-medium text-[#8a8a85]">
              Everyone &amp; everywhere I&apos;ve contributed
            </p>

            <OrgsLogoWall />
          </div>
        </section>

        {/* Section 06: Recognition and notes */}
        <section className="moment border-t border-[#ebebe7]" data-mascot-seat="notes">
          <div className="wrap flex flex-col items-center">
            <BuddySeat
              id="notes"
              size={64}
              line="NASA Dragonfly, UNICEF, New Zealand CSW. Busy guy."
              className="mb-10"
            />

            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
              <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] text-[#161615] tabular-nums">
                02
              </span>
              <span>Recognition &amp; notes</span>
            </div>

            <div className="mt-10 flex w-full max-w-5xl items-center justify-center gap-5 sm:gap-8">
              {/* Left flanked glass peek */}
              <button
                type="button"
                onClick={prevNote}
                aria-label="Previous note preview"
                className="hidden h-56 w-40 shrink-0 flex-col justify-between rounded-[1.75rem] border border-black/[0.05] bg-[#f5f5f2]/75 p-5 text-left opacity-50 blur-[1.5px] transition-all duration-300 hover:opacity-80 hover:blur-0 lg:flex"
              >
                <span className="font-mono text-[10px] text-[#8a8a85]">
                  {FIELD_NOTES[(noteIdx - 1 + FIELD_NOTES.length) % FIELD_NOTES.length]?.project}
                </span>
                <p className="line-clamp-4 text-[12px] leading-snug text-[#161615]">
                  {FIELD_NOTES[(noteIdx - 1 + FIELD_NOTES.length) % FIELD_NOTES.length]?.name}
                </p>
              </button>

              {/* Center active glass card */}
              <div className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.18)] sm:p-10">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 left-1/2 h-36 w-80 -translate-x-1/2 rounded-full opacity-25 blur-3xl"
                  style={{
                    background:
                      "linear-gradient(90deg, #009dff 0%, #9b4bdb 50%, #f2e97c 100%)",
                  }}
                />

                {activeNote.image && (
                  <div className="mat relative mb-6 aspect-[16/10] w-full bg-[#f5f5f2]">
                    <Image
                      src={activeNote.image}
                      alt={activeNote.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 600px"
                      className="object-contain p-3"
                    />
                  </div>
                )}

                <p className="relative z-10 text-center text-[17px] leading-[1.55] tracking-[-0.015em] text-[#161615] sm:text-[19px]">
                  {activeNote.quote}
                </p>

                <div className="relative z-10 mt-6 flex flex-col items-center gap-1 text-center">
                  <p className="text-[14px] font-medium text-[#161615]">
                    {activeNote.name}
                  </p>
                  <p className="text-[12px] text-[#8a8a85]">{activeNote.role}</p>
                  {activeNote.href && (
                    <a
                      href={activeNote.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-[#161615] underline decoration-[#c6c6c0] underline-offset-4 hover:decoration-[#161615]"
                    >
                      Read article <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>

              {/* Right flanked glass peek */}
              <button
                type="button"
                onClick={nextNote}
                aria-label="Next note preview"
                className="hidden h-56 w-40 shrink-0 flex-col justify-between rounded-[1.75rem] border border-black/[0.05] bg-[#f5f5f2]/75 p-5 text-left opacity-50 blur-[1.5px] transition-all duration-300 hover:opacity-80 hover:blur-0 lg:flex"
              >
                <span className="font-mono text-[10px] text-[#8a8a85]">
                  {FIELD_NOTES[(noteIdx + 1) % FIELD_NOTES.length]?.project}
                </span>
                <p className="line-clamp-4 text-[12px] leading-snug text-[#161615]">
                  {FIELD_NOTES[(noteIdx + 1) % FIELD_NOTES.length]?.name}
                </p>
              </button>
            </div>

            <div className="mt-7 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={prevNote}
                aria-label="Previous note"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white transition-colors hover:bg-[#efefeb]"
              >
                <ArrowLeft size={15} />
              </button>
              <span className="font-mono text-[12px] text-[#8a8a85] tabular-nums">
                {noteIdx + 1} / {FIELD_NOTES.length}
              </span>
              <button
                type="button"
                onClick={nextNote}
                aria-label="Next note"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white transition-colors hover:bg-[#efefeb]"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        {/* Section 07: Explore grid */}
        <section className="moment border-t border-[#ebebe7]" data-mascot-seat="explore">
          <div className="wrap">
            <div className="flex flex-col items-center text-center">
              <BuddySeat
                id="explore"
                size={64}
                align="right"
                line="Pick a card, any card. Portability is my one skill."
                className="mb-8"
              />
              <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
                <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] text-[#161615] tabular-nums">
                  03
                </span>
                <span>Explore</span>
              </div>
              <p className="mt-5 max-w-[44ch] text-[16px] leading-[1.55] text-[#8a8a85]">
                Everything from empirical research to security disclosures,
                open-source builds, and FPV racing.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {EXPLORE_CARDS.map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="bounce-card group flex flex-col justify-between rounded-[1.5rem] p-3"
                >
                  <div>
                    <div className="mat relative aspect-[10/7] w-full bg-[#f5f5f2]">
                      <Image
                        src={card.image}
                        alt={card.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 340px"
                        className={`transition-transform duration-500 group-hover:scale-105 ${
                          card.title === "About"
                            ? "object-cover object-top grayscale"
                            : "object-contain p-2"
                        }`}
                      />
                    </div>

                    <div className="px-2 pb-2 pt-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[16px] font-medium text-[#161615]">
                            {card.title}
                          </h3>
                          <p className="text-[12px] text-[#8a8a85]">
                            {card.subtitle}
                          </p>
                        </div>
                        <ArrowUpRight
                          size={16}
                          className="mt-1 text-[#c6c6c0] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#161615]"
                        />
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed text-[#8a8a85]">
                        {card.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 px-2 pb-2 pt-3">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#f5f5f2] px-2.5 py-1 text-[11px] font-medium text-[#161615]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Section 08: Closing CTA */}
        <section className="wrap py-20 sm:py-28">
          <div className="flex flex-col items-start gap-6 border-t border-[#ebebe7] pt-14">
            <BuddySeat
              id="cta"
              size={64}
              line="Let's talk. The form is rate-limited and very polite."
            />
            <h2 className="max-w-[16ch] text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#161615]">
              Let&apos;s build something real.
            </h2>
            <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#8a8a85]">
              If you care about open source, empirical research, AI security, or
              fundamental computational problems. Send a message.
            </p>
            <div className="pt-2">
              <MetalButton onClick={() => setContactOpen(true)}>
                Contact
              </MetalButton>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <FooterMeadow onOpenPalette={() => setPaletteOpen(true)} />

      <ChromeMascot />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenContact={() => setContactOpen(true)}
      />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
