import { ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ArchitectureTelemetryPanel } from "@/components/sections/ArchitectureTelemetryPanel";
import { FIELD_NOTES, SITE } from "@/data/portfolio";

export default function ResearchPage() {
  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock />
      <main className="wrap pb-24 pt-28">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
            <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] tabular-nums">
              03
            </span>
            <span>Research &amp; Policy</span>
          </div>
          <h1 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.025em]">
            Empirical research where AI, security, and policy collide.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#8a8a85]">
            Affiliated with UT Austin&apos;s TACC supercomputing facility (HETDEX &amp;
            NASA Dark Energy Explorers), NSF and DOE Vera C. Rubin Observatory, and
            responsible vulnerability research under the U.S. DoD VDP.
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
              Featured Essay · LinkedIn Pulse · Jul 17, 2026
            </p>
            <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] sm:text-2xl">
              Ethical Implications and Human Agency in the Age of Artificial Intelligence
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium shadow-sm">
            Read essay <ArrowUpRight size={14} />
          </span>
        </a>

        <ArchitectureTelemetryPanel variant="hetdex" />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {FIELD_NOTES.map((note) => (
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
