import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { PROJECTS } from "@/data/portfolio";

export default function WorkPage() {
  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock />
      <main className="wrap pb-24 pt-28">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
            <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] tabular-nums">
              02
            </span>
            <span>Selected Work</span>
          </div>
          <h1 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.025em]">
            Research, ventures &amp; systems built in the open.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#8a8a85]">
            Each track pairs empirical curiosity with practical engineering, from
            HETDEX spectral data and agentic RAG to offensive security disclosures.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="bounce-card group flex flex-col justify-between rounded-[1.5rem] p-6"
            >
              <div>
                {project.image && (
                  <div className="mat relative mb-5 aspect-[16/10] w-full bg-[#f5f5f2]">
                    <Image
                      src={project.image}
                      alt={`${project.title} live screenshot`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 600px"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between text-[12px] text-[#8a8a85]">
                  <span className="font-mono tabular-nums">
                    {project.index} · {project.year}
                  </span>
                  <span>{project.category}</span>
                </div>
                <h2 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-[#161615]">
                  {project.title}
                </h2>
                <p className="mt-1 text-[14px] text-[#8a8a85]">
                  {project.subtitle}
                </p>
                <p className="mt-4 text-[14px] leading-relaxed text-[#161615]/80">
                  {project.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#ebebe7] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#f5f5f2] px-2.5 py-1 text-[11px] font-medium text-[#161615]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[#c6c6c0] transition-colors group-hover:text-[#161615]"
                />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
