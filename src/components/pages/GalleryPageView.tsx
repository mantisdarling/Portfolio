"use client";
import { useState, useRef } from "react";
import { caseStudies } from "@/data/caseStudies";
import Image from "next/image";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";
import { GALLERY_ITEMS, SITE, type GalleryItem } from "@/data/portfolio";

export function GalleryPageView({ locale = "en" }: { locale?: Locale }) {
  const copy = LOCALE_COPY[locale].pages.gallery;

  const labels = {
    en: [
      "All",
      "Documents",
      "Field notes",
      "Projects",
      "Previous",
      "Next",
      "Close",
      "Read more",
    ],
    hi: [
      "सभी",
      "दस्तावेज़",
      "नोट्स",
      "प्रोजेक्ट",
      "पिछला",
      "अगला",
      "बंद करें",
      "और पढ़ें",
    ],
    ru: [
      "Все",
      "Документы",
      "Заметки",
      "Проекты",
      "Назад",
      "Далее",
      "Закрыть",
      "Подробнее",
    ],
  }[locale];
  const [filter, setFilter] = useState(0);
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<[number, number]>([0, 0]);
  const descriptions: Record<string, string> = {
    "g-nasa":
      "A commemorative pass for submitting my name to the Dragonfly mission.",
    "g-unicef":
      "Model United Nations · A delegate welcome letter for the child protection committee.",
    "g-nz":
      "My delegate badge for the Commission on the Status of Women simulation.",
    g1: "The UT Austin campus · My work with the HETDEX survey.",
    g2: "Long-exposure light trails trace an FPV race course.",
    g3: "Drone lab photograph · Cover for my SkillMe AI triage project.",
    g4: "An essay on responsibility and human choices in AI systems.",
    g5: "Independent participation in the public vulnerability disclosure program.",
    g6: "Citizen science · Exploring deep-field observation footprints.",
  };
  const entries: (GalleryItem & {
    group: number;
    href: string;
    caption: string;
  })[] = [
    ...GALLERY_ITEMS.map((item) => ({
      ...item,
      group: item.image ? 1 : 2,
      href:
        item.id === "g4"
          ? SITE.articleUrl
          : localizeHref(item.id === "g1" ? "/research" : "/about", locale),
      caption:
        (locale === "en" ? descriptions[item.id] || item.tag : item.tag) +
        " · " +
        item.year,
    })),
    ...caseStudies(locale).map((p) => ({
      id: p.slug,
      title: p.title,
      tag: p.category,
      year: p.year,
      accent: p.accent,
      image: p.image,
      aspect: "landscape" as const,
      group: 3,
      caption: p.subtitle,
      href: localizeHref("/projects/" + p.slug, locale),
    })),
  ];
  const items = entries.filter((item) => !filter || item.group === filter);
  const current = items[index];
  if (!current) return null;
  function step(delta: number) {
    setIndex((i) => (i + delta + items.length) % items.length);
  }
  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock locale={locale} />

      <main className="wrap pb-24 pt-28">
        <div className="max-w-2xl">
          <div className="inline-flex items-center rounded-full border border-black/[0.06] bg-white px-3.5 py-1.5 text-[13px] font-medium">
            <span>{copy.pill}</span>
          </div>
          <h1 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.025em]">
            {copy.heading}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#686864]">
            {copy.intro}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {labels.slice(0, 4).map((label, i) => (
            <button
              key={label}
              aria-pressed={filter === i}
              onClick={() => {
                setFilter(i);
                setIndex(0);
              }}
              className="rounded-full border border-black/15 px-4 py-3 text-sm aria-pressed:bg-black aria-pressed:text-white"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="archive-grid mt-6 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
          {items.map((item, idx) => (
            <button
              id={item.id}
              onClick={() => {
                setIndex(idx);
                dialog.current?.showModal();
              }}
              aria-label={item.title + " · " + item.tag}
              key={item.id}
              className="bounce-card min-w-0 scroll-mt-24 text-left group flex flex-col overflow-hidden rounded-[1.5rem] p-2 md:p-3"
            >
              {item.image ? (
                <div className="mat relative aspect-[4/3] w-full bg-[#f5f5f2]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 440px"
                    className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              ) : (
                <div className="mat w-full">
                  <ProjectArtwork
                    title={item.title}
                    label={`${item.tag} · ${item.year}`}
                    accent={item.accent}
                    photo={item.coverPhoto}
                    pattern={
                      entries.indexOf(item) % 5 === 0
                        ? "grid"
                        : entries.indexOf(item) % 5 === 1
                          ? "bars"
                          : entries.indexOf(item) % 5 === 2
                            ? "diagonal"
                            : entries.indexOf(item) % 5 === 3
                              ? "radial"
                              : "signal"
                    }
                    className="aspect-[4/3] w-full"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-4">
                <div>
                  <span className="text-[14px] font-medium text-[#161615]">
                    {item.title}
                  </span>
                  <p className="text-[12px] text-[#686864]">{item.tag}</p>
                </div>
                <span className="hidden sm:inline shrink-0 font-mono text-[11px] text-[#686864] tabular-nums">
                  {item.year}
                </span>
              </div>
            </button>
          ))}
        </div>
        <dialog
          ref={dialog}
          aria-labelledby="gallery-title"
          className="fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,1000px)] overflow-auto rounded-3xl bg-[#151515] p-4 text-white backdrop:bg-black/70"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse")
              start.current = [e.clientX, e.clientY];
          }}
          onPointerUp={(e) => {
            const dx = e.clientX - start.current[0];
            if (
              e.pointerType === "mouse" &&
              Math.abs(dx) >
                Math.max(55, Math.abs(e.clientY - start.current[1]))
            )
              step(dx < 0 ? 1 : -1);
          }}
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) start.current = [t.clientX, t.clientY];
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            if (!touch) return;
            const dx = touch.clientX - start.current[0];
            if (
              Math.abs(dx) >
              Math.max(48, Math.abs(touch.clientY - start.current[1]))
            )
              step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="mb-3 flex items-center gap-2 text-sm">
            <button
              className="size-11 rounded-full bg-white/10"
              aria-label={labels[4]}
              onClick={() => step(-1)}
            >
              ←
            </button>
            {index + 1} / {items.length}
            <button
              className="size-11 rounded-full bg-white/10"
              aria-label={labels[5]}
              onClick={() => step(1)}
            >
              →
            </button>
            <button
              className="ml-auto rounded-full bg-white/10 px-4 py-3"
              onClick={() => dialog.current?.close()}
            >
              {labels[6]} ×
            </button>
          </div>
          {current.image || current.coverPhoto ? (
            <div key={current.id} className="gallery-view relative h-[60dvh]">
              <Image
                fill
                draggable={false}
                className="object-contain"
                sizes="(max-width: 1000px) 94vw, 1000px"
                src={(current.image || current.coverPhoto)!}
                alt={current.title}
              />
            </div>
          ) : (
            <div className="grid min-h-[36dvh] place-items-center bg-[#f5ead5] p-6 text-center font-serif text-5xl text-black">
              {current.title}
            </div>
          )}
          <div
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-4 p-3"
          >
            <div>
              <h2 id="gallery-title" className="text-lg">
                {current.title}
              </h2>
              <p className="text-sm text-white/75">{current.caption}</p>
            </div>
            <a className="underline underline-offset-4" href={current.href}>
              {labels[7]} ↗
            </a>
          </div>
        </dialog>
      </main>
    </div>
  );
}
