import { ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ArchitectureTelemetryPanel } from "@/components/sections/ArchitectureTelemetryPanel";
import { LOCALE_COPY, type Locale } from "@/data/locales";
import { fieldNotes } from "@/data/fieldCopy";
import { SITE } from "@/data/portfolio";

export function ResearchPageView({ locale = "en" }: { locale?: Locale }) {
  const copy = LOCALE_COPY[locale].pages.research;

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
          <p className="mt-4 text-[15px] leading-relaxed text-[#8a8a85]">
            {copy.intro}
          </p>
        </div>

        <a
          href={SITE.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bounce-card mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-[#f5f5f2] p-7"
        >
          <div>
            <p className="text-[12px] font-medium text-[#8a8a85]">
              {copy.essayMeta}
            </p>
            <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] sm:text-2xl">
              {copy.essayTitle}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium shadow-sm">
            {copy.readEssay} <ArrowUpRight size={14} />
          </span>
        </a>

        <ArchitectureTelemetryPanel locale={locale} variant="hetdex" />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {fieldNotes(locale).map((note) => (
            <div
              key={note.name}
              className="rounded-[1.5rem] border border-black/[0.06] bg-white p-6"
            >
              <p className="font-mono text-[11px] text-[#8a8a85]">{note.project}</p>
              <h3 className="mt-2 text-lg font-medium text-[#161615]">
                {note.name}
              </h3>
              <p className="text-[12px] text-[#8a8a85]">{note.role}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-[#161615]/80">
                {note.quote}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
