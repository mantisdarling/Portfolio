import type { Metadata } from "next";
import { isSupportedLocale, LOCALE_COPY, localizeHref } from "@/data/locales";
import { caseStudies } from "@/data/caseStudies";
import { PROJECTS, SITE } from "@/data/portfolio";
import { origin } from "./siteOrigin";

export { origin };
const summaries = {
  en: {
    research: "Explore Mantis Dave’s work on HETDEX and Rubin Observatory data, security research and the role of human agency in AI.",
    cv: "Review Mantis Dave’s research experience, systems projects, education at IIT Madras and professional certifications.",
    contact: "Contact Mantis Dave about open-source projects, empirical research, AI security or collaboration on computing problems.",
  },
  hi: {
    research: "HETDEX और रुबिन वेधशाला के डेटा, साइबर सुरक्षा और एआई में मानव निर्णय की भूमिका पर Mantis Dave का काम देखें।",
    cv: "Mantis Dave के शोध अनुभव, सिस्टम प्रोजेक्ट, IIT Madras में शिक्षा और पेशेवर प्रमाणपत्रों के बारे में पढ़ें।",
    contact: "ओपन सोर्स प्रोजेक्ट, शोध, एआई सुरक्षा या कंप्यूटिंग की समस्याओं पर सहयोग के लिए Mantis Dave से संपर्क करें।",
  },
  ru: {
    research: "Работы Мантиса Дейва с данными HETDEX и обсерватории Рубин, исследования безопасности и роли человека в принятии решений в эпоху ИИ.",
    cv: "Опыт исследований Мантиса Дейва, системные проекты, учёба в IIT Madras и профессиональные сертификаты.",
    contact: "Свяжитесь с Мантисом Дейвом по вопросам открытого кода, исследований, безопасности ИИ и сотрудничества в области информатики.",
  },
};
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
  const normalized = language.toLowerCase();
  const locale = isSupportedLocale(normalized) ? normalized : "en";
  const { dock, pages, hero } = LOCALE_COPY[locale];
  const project = caseStudies(locale).find(
    (p) => path === "/projects/" + p.slug,
  );
  const pagesByPath: Record<string, string[]> = {
    "/": [hero.roleLine, hero.bio],
    "/work": [dock.work, pages.work.intro],
    "/gallery": [dock.archive, pages.gallery.intro],
    "/research": [dock.research, summaries[locale].research],
    "/contact": [dock.contact, summaries[locale].contact],
    "/about": [dock.about, aboutDescriptions[locale]],
    "/cv": [cvTitles[locale], summaries[locale].cv],
  };
  const [name, description] = project
    ? [
        locale === "en" ? project.title : `${project.title} — ${project.category}`,
        project.subtitle,
      ]
    : (pagesByPath[path] ?? pagesByPath["/"]!);
  const title =
    path === "/" ? SITE.name + " | " + name : name + " | " + SITE.name;
  const canonical = origin + localizeHref(path, locale);
  const images = [
    origin + (path === "/" || path === "/cv" ? "" : path) + "/opengraph-image",
  ];
  return {
    title,
    description,
    authors: [{ name: SITE.name, url: languages("/about")[locale] }],
    creator: SITE.name,
    alternates: { canonical, languages: languages(path) },
    openGraph: {
      type: "website",
      siteName: SITE.brand,
      url: canonical,
      title,
      description,
      images,
      locale,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
