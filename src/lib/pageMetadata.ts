import type { Metadata } from "next";
import { isSupportedLocale, LOCALE_COPY, localizeHref } from "@/data/locales";
import { caseStudies } from "@/data/caseStudies";
import { PROJECTS } from "@/data/portfolio";

export const origin = "https://www.mantisdarling.in";
const aboutDescriptions = {
  en: "Explore Mantis Dave’s education at IIT Madras, research experience, certifications, and time racing FPV drones with MultiGP.",
  hi: "IIT Madras में Mantis Dave की पढ़ाई, शोध के अनुभव, प्रमाणपत्रों और MultiGP में FPV ड्रोन रेसिंग के बारे में जानें।",
  ru: "Узнайте об учёбе Мантиса Дейва в IIT Madras, его исследованиях, профессиональных сертификатах и участии в гонках FPV-дронов MultiGP.",
};
const cvTitles = { en: "CV", hi: "जीवनवृत्त", ru: "Резюме" };

export const paths = [
  "/",
  "/work",
  "/about",
  "/gallery",
  "/research",
  "/contact",
  "/cv",
  ...PROJECTS.map((p) => "/projects/" + p.slug),
];

export function languages(path: string) {
  return {
    en: origin + path,
    hi: origin + localizeHref(path, "hi"),
    ru: origin + localizeHref(path, "ru"),
    "x-default": origin + path,
  };
}

export function pageMetadata(path: string, language = "en"): Metadata {
  const locale = isSupportedLocale(language) ? language : "en";
  const { dock, pages, hero } = LOCALE_COPY[locale];
  const project = caseStudies(locale).find(
    (p) => path === "/projects/" + p.slug,
  );
  const pagesByPath: Record<string, string[]> = {
    "/": [hero.roleLine, hero.bio],
    "/work": [dock.work, pages.work.intro],
    "/gallery": [dock.archive, pages.gallery.intro],
    "/research": [dock.research, pages.research.heading],
    "/contact": [dock.contact, pages.contact.intro],
    "/about": [dock.about, aboutDescriptions[locale]],
    "/cv": [
      cvTitles[locale],
      [
        pages.cv.experienceHeading,
        pages.cv.projectsHeading,
        pages.cv.educationHeading,
      ].join(" · "),
    ],
  };
  const [name, description] = project
    ? [
        locale === "en" ? project.title : `${project.title} — ${project.category}`,
        project.subtitle,
      ]
    : (pagesByPath[path] ?? pagesByPath["/"]!);
  const title =
    path === "/" ? "Mantis Dave | " + name : name + " | Mantis Dave";
  const canonical = origin + localizeHref(path, locale);
  const images = [
    origin + (path === "/" || path === "/cv" ? "" : path) + "/opengraph-image",
  ];
  return {
    title,
    description,
    alternates: { canonical, languages: languages(path) },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      images,
      locale,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
