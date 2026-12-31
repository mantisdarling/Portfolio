import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ArchitectureTelemetryPanel } from "@/components/sections/ArchitectureTelemetryPanel";
import { NeuroSchedCaseStudy } from "@/components/sections/NeuroSchedCaseStudy";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";
import { caseStudies } from "@/data/caseStudies";
import { projectStories } from "@/data/projectStories";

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
  const related = projects.filter((p) => p.slug !== project.slug).slice(0, 3);
  const isNeuroSched = project.slug === "neurosched";
  const story = projectStories[project.slug];
  const storyCopy = story?.copy[locale];

  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock locale={locale} />

      <main className="wrap pb-24 pt-28">
        <Link
          href={localizeHref("/work", locale)}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#8a8a85] transition-colors hover:text-[#161615]"
        >
          <ArrowLeft size={14} /> {copy.backToWork}
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <p className="font-mono text-[12px] text-[#8a8a85]">
              {project.index} · {project.category}
            </p>
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em]">
              {project.title}
            </h1>
            <p className="max-w-2xl text-[17px] text-[#8a8a85]">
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

        {isNeuroSched && <NeuroSchedCaseStudy locale={locale} />}

        {story && storyCopy && (
          <div className="mt-9 grid gap-6 rounded-[1.5rem] border border-[#ebebe7] bg-[#f5f5f2] p-5 sm:mt-12 sm:p-8 md:grid-cols-2 md:gap-8">
            <section aria-labelledby="project-contribution">
              <h2 id="project-contribution" className="text-xl font-medium tracking-tight">
                {copy.contribution}
              </h2>
              <p className="mt-1 text-[13px] text-[#53534e]">{project.role}</p>
              <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-[#393935]">
                {storyCopy.contribution}
              </p>
              <a href={story.contributionUrl} className="mt-3 inline-flex min-h-11 items-center gap-1 text-[13px] font-medium underline underline-offset-4">
                {storyCopy.contributionLink} <ArrowUpRight aria-hidden="true" className="shrink-0" size={14} />
              </a>
            </section>
            <section aria-labelledby="project-outcome" className="border-t border-[#deded8] pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <h2 id="project-outcome" className="text-xl font-medium tracking-tight">
                {copy.outcome}
              </h2>
              <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-[#393935]">
                {storyCopy.outcome}
              </p>
              <a href={story.outcomeUrl} className="mt-3 inline-flex min-h-11 items-center gap-1 text-[13px] font-medium underline underline-offset-4">
                {storyCopy.outcomeLink} <ArrowUpRight aria-hidden="true" className="shrink-0" size={14} />
              </a>
            </section>
          </div>
        )}

        <div className={`mat mt-10 ${isNeuroSched ? "max-w-[920px]" : ""}`}>
          {project.image ? (
            <div className="relative aspect-[16/9] w-full bg-[#f5f5f2]">
              <Image
                src={project.image}
                loading={isNeuroSched ? "lazy" : "eager"}
                fetchPriority={isNeuroSched ? "auto" : "high"}
                alt={`${project.title} ${locale === "hi" ? "का स्क्रीनशॉट" : locale === "ru" ? "— снимок экрана" : "live screenshot"}`}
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

        {isNeuroSched && (
          <ArchitectureTelemetryPanel locale={locale} variant="neurosched" />
        )}

        <section className="mt-20 border-t border-[#ebebe7] pt-12">
          <p className="mb-5 text-[13px] font-medium text-[#8a8a85]">
            {copy.continueExploring}
          </p>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={localizeHref(`/projects/${item.slug}`, locale)}
                className="bounce-card rounded-[1.25rem] p-5"
              >
                <p className="font-mono text-[11px] text-[#8a8a85]">
                  {item.index} · {item.category}
                </p>
                <h3 className="mt-2 text-lg font-medium text-[#161615]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13px] text-[#8a8a85]">{item.subtitle}</p>
              </Link>
            ))}
          </div>
        </section>

        <nav
          id="next-steps"
          aria-label={copy.nextSteps}
          className="mt-8 flex scroll-mt-20 flex-col gap-3 border-t border-[#ebebe7] pt-6 sm:flex-row"
        >
          <Link
            href={localizeHref("/contact", locale)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#161615] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#353533]"
          >
            {copy.contactMe} <ArrowRight aria-hidden="true" size={15} />
          </Link>
          <Link
            href={localizeHref("/work", locale)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-black/[0.08] bg-white px-5 py-2 text-[14px] font-medium text-[#161615] transition-colors hover:bg-[#efefeb]"
          >
            {copy.seeAllProjects} <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </nav>
      </main>
    </div>
  );
}
