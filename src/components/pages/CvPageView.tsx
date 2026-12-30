"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { caseStudies } from "@/data/caseStudies";
import { LOCALE_COPY, localizeHref, type Locale } from "@/data/locales";
import {
  CERTIFICATIONS,
  EXPERIENCE_HIGHLIGHTS,
  SITE,
  SPEAKER_BIO,
} from "@/data/portfolio";

/**
 * Clean, single-page print-optimized CV view.
 */
export function CvPageView({ locale = "en" }: { locale?: Locale }) {
  const projects = caseStudies(locale);
  const copy = LOCALE_COPY[locale].pages.cv;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("print") === "1") {
      const t = window.setTimeout(() => window.print(), 250);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f5f2] px-4 py-8 text-[#161615] print:bg-white print:p-0">
      <div className="mx-auto mb-6 flex flex-wrap gap-3 max-w-[820px] items-center justify-between print:hidden">
        <Link
          href={localizeHref("/about", locale)}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#686864] transition-colors hover:text-[#161615]"
        >
          <ArrowLeft size={14} /> {copy.backToAbout}
        </Link>
        <a download href="/mantis-dave-cv.pdf" className="text-sm underline underline-offset-4">{{en:"Download",hi:"डाउनलोड",ru:"Скачать"}[locale]} PDF (EN)</a>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#161615] px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-85"
        >
          <Printer size={14} /> {copy.printPdf}
        </button>
      </div>

      <article className="cv-sheet mx-auto max-w-[820px] rounded-2xl border border-black/[0.08] bg-white p-8 shadow-sm sm:p-12 print:max-w-none print:rounded-none print:border-0 print:p-6 print:shadow-none">
        <header className="border-b border-[#ebebe7] pb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#161615]">
              {SITE.name}
            </h1>
            <span className="font-mono text-[11px] text-[#686864]">
              {SITE.website} · {SITE.email}
            </span>
          </div>
          <p className="mt-1 text-[13px] font-medium text-[#686864]">
            {SITE.role} · {SITE.location} · ORCID 0009-0004-6916-3526
          </p>
          <p className="mt-3 text-[12px] leading-relaxed text-[#161615]/85">
            {SPEAKER_BIO}
          </p>
        </header>

        <section className="mt-5">
          <h2 className="font-mono text-[10px] uppercase tracking-wider text-[#686864]">
            {copy.experienceHeading}
          </h2>
          <div className="mt-2.5 space-y-2.5">
            {EXPERIENCE_HIGHLIGHTS.map((item) => (
              <div
                key={`${item.org}-${item.role}`}
                className="flex flex-col justify-between gap-0.5 sm:flex-row sm:gap-4"
              >
                <div className="sm:w-2/3">
                  <p className="text-[12px] font-semibold text-[#161615]">
                    {item.role} · {item.org}
                  </p>
                  <p className="text-[11px] leading-snug text-[#161615]/75">
                    {item.summary}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[#686864]">
                  {item.period}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 border-t border-[#ebebe7] pt-4">
          <h2 className="font-mono text-[10px] uppercase tracking-wider text-[#686864]">
            {copy.projectsHeading}
          </h2>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.slug}
                className="rounded-lg bg-[#f5f5f2] p-2.5 print:border print:border-[#ebebe7] print:bg-white"
              >
                <p className="text-[12px] font-semibold text-[#161615]">
                  {project.title} ·{" "}
                  <span className="font-normal text-[#686864]">
                    {project.stack.slice(0, 3).join(", ")}
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#161615]/80">
                  {project.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 grid gap-6 border-t border-[#ebebe7] pt-4 sm:grid-cols-2">
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-wider text-[#686864]">
              {copy.educationHeading}
            </h2>
            <ul className="mt-2 space-y-1.5 text-[11px] text-[#161615]/85">
              <li>
                <strong className="font-semibold text-[#161615]">IIT Madras</strong> · B.S. Data Science (2026 to 2030)
              </li>
              <li>
                <strong className="font-semibold text-[#161615]">Y Combinator</strong> · Startup School Founder Cohort
              </li>
              <li>
                <strong className="font-semibold text-[#161615]">OSSU</strong> · Computer Science Systems Track
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-wider text-[#686864]">
              {copy.credentialsHeading}
            </h2>
            <ul className="mt-2 space-y-1 text-[11px] text-[#161615]/85">
              {CERTIFICATIONS.slice(0, 4).map((cert) => (
                <li key={cert.title}>
                  {cert.title} ({cert.issuer})
                </li>
              ))}
            </ul>
          </div>
        </section>
      </article>
    </div>
  );
}
