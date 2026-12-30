import { ProjectLab } from "@/components/sections/ProjectLab";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ArchitectureTelemetryPanel } from "@/components/sections/ArchitectureTelemetryPanel";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import { caseStudies } from "@/data/caseStudies";
import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";

export function ProjectDetailView({
  slug,
  locale = "en",
}: {
  slug: string;
  locale?: Locale;
}) {
  const projects = caseStudies(locale);
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const copy = LOCALE_COPY[locale].pages.projectDetail;
  const index = projects.indexOf(project);
  const related = [...projects.slice(index + 1), ...projects.slice(0, index)].slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock locale={locale} />

      <main data-case={slug} className="wrap pb-24 pt-28">
        <Link
          href={localizeHref("/work", locale)}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#686864] transition-colors hover:text-[#161615]"
        >
          <ArrowLeft size={14} /> {copy.backToWork}
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <p className="font-mono text-[12px] text-[#686864]">
              {project.index} · {project.category}
            </p>
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em]">
              {project.title}
            </h1>
            <p className="max-w-2xl text-[17px] text-[#686864]">
              {project.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3 lg:col-span-4 lg:justify-end">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#161615] px-4 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-85"
            >
              {copy.visit} <ArrowUpRight size={14} />
            </a>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-[13px] font-medium text-[#161615] transition-colors hover:bg-[#efefeb]"
            >
              {copy.source} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="case-cover mt-10">
          {project.image ? (
            <div className="relative aspect-[16/9] w-full bg-[#f5f5f2]">
              <Image
                loading="eager"
                src={project.image}
                alt={`${project.title} live screenshot`}
                fill
                sizes="(max-width: 768px) 100vw, 1200px"
                className="object-cover object-top"
              />
            </div>
          ) : (
            <ProjectArtwork
              title={project.title}
              label={`${project.category} · ${project.year}`}
              accent={project.accent}
              pattern={project.pattern}
              className="aspect-[16/8] w-full"
            />
          )}
        </div>

        <div className="case-facts mt-8 grid grid-cols-1 divide-x divide-y divide-[#ebebe7] rounded-[1.25rem] border border-[#ebebe7] md:grid-cols-3 md:divide-y-0">
          {project.metrics.map((m) => (
            <div key={m.label} className="min-w-0 break-words p-4">
              <p className="text-2xl font-medium tracking-[-0.02em] text-[#161615] tabular-nums">
                {m.value}
              </p>
              <p className="mt-1 text-[12px] text-[#686864]">{m.label}</p>
            </div>
          ))}
        </div>

        <ProjectLab slug={slug} locale={locale} />
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <section className="space-y-2.5">
              <h2 className="text-[13px] font-medium text-[#686864]">
                {copy.problem}
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#161615]/90">
                {project.challenge}
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="text-[13px] font-medium text-[#686864]">
                {copy.approach}
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#161615]/90">
                {project.architecture}
              </p>
            </section>
            <section className="space-y-2.5">
              <h2 className="text-[13px] font-medium text-[#686864]">
                {
                  { en: "Design lesson", hi: "डिज़ाइन से सीख", ru: "Вывод" }[
                    locale
                  ]
                }
              </h2>
              <p className="leading-relaxed">{project.takeaway}</p>
            </section>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-[1.25rem] border border-[#ebebe7] bg-[#f5f5f2] p-6">
              <h2 className="text-[13px] font-medium text-[#686864]">
                {copy.highlights} · {project.role}
              </h2>
              <ul className="mt-4 space-y-3 text-[14px] leading-relaxed text-[#161615]">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#161615]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full bg-[#efefeb] px-3 py-1 text-[12px] font-medium text-[#161615]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {project.slug === "neurosched" && (
          <ArchitectureTelemetryPanel locale={locale} variant="neurosched" />
        )}

        <section className="mt-20 border-t border-[#ebebe7] pt-12">
          <p className="mb-5 text-[13px] font-medium text-[#686864]">
            {copy.continueExploring}
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={localizeHref(`/projects/${item.slug}`, locale)}
                className="bounce-card rounded-[1.25rem] p-5"
              >
                <p className="font-mono text-[11px] text-[#686864]">
                  {item.index} · {item.category}
                </p>
                <h3 className="mt-2 text-lg font-medium text-[#161615]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13px] text-[#686864]">
                  {item.subtitle}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
