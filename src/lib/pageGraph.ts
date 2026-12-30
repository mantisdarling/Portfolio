import { LOCALE_COPY, type Locale } from "@/data/locales";
import { SITE } from "@/data/portfolio";
import { languages, pageMetadata } from "./pageMetadata";
import { origin } from "./siteOrigin";

const personId = origin + "/#person";
const websiteId = origin + "/#website";

export function pageGraph(path: string, locale: Locale): Record<string, unknown>[] {
  const url = languages(path)[locale];
  const { title, description } = pageMetadata(path, locale);
  const page = {
    "@id": url + "#page",
    url,
    name: title,
    description,
    inLanguage: locale,
    isPartOf: { "@id": websiteId },
  };
  const graph: Record<string, unknown>[] = [];
  if (path === "/" && locale === "en") {
    graph.push({
      "@type": "WebSite",
      "@id": websiteId,
      url,
      name: SITE.brand,
      alternateName: SITE.name,
      publisher: { "@id": personId },
    });
  }
  if (path === "/" || path === "/about") {
    graph.push({
      "@type": "Person",
      "@id": personId,
      name: SITE.name,
      alternateName: SITE.brand,
      url: origin + "/",
      email: "mailto:" + SITE.email,
      jobTitle: SITE.role,
      description: LOCALE_COPY[locale].hero.bio,
      sameAs: [SITE.orcid, SITE.github, SITE.linkedin, SITE.x, SITE.bluesky, SITE.googleDev],
    });
    graph.push({
      ...page,
      "@type": path === "/about" ? "ProfilePage" : "WebPage",
      mainEntity: { "@id": personId },
    });
  }
  return graph;
}
