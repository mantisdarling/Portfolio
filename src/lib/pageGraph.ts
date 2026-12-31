import { LOCALE_COPY, type Locale } from "@/data/locales";
import { caseStudies } from "@/data/caseStudies";
import { fieldNotes, galleryItems } from "@/data/fieldCopy";
import { SITE } from "@/data/portfolio";
import { languages, pageMetadata } from "./pageMetadata";
import { origin } from "./siteOrigin";
import { personId, profiles, projectCredit } from "./identity";

const websiteId = origin + "/#website";

function collectionItems(path: string, locale: Locale) {
  if (path === "/work") {
    return caseStudies(locale).map(project => ({
      "@type": "WebPage",
      name: project.title,
      url: languages("/projects/" + project.slug)[locale],
    }));
  }
  if (path === "/research") {
    return fieldNotes(locale).map(note => ({
      "@type": "CreativeWork",
      name: note.name,
      description: note.quote,
      url: note.href,
    }));
  }
  if (path === "/gallery") {
    return galleryItems(locale).map(item => {
      const image = item.image ?? item.coverPhoto;
      return image
        ? { "@type": "ImageObject", name: item.title, contentUrl: origin + image }
        : { "@type": "CreativeWork", name: item.title };
    });
  }
  return undefined;
}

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
    breadcrumb: path === "/" ? undefined : { "@id": url + "#breadcrumbs" },
  };
  const graph: Record<string, unknown>[] = [];
  const project = caseStudies(locale).find(p => path === "/projects/" + p.slug);
  if (path.startsWith("/projects/") && !project) return [];
  if (path !== "/") {
    const { dock } = LOCALE_COPY[locale];
    const trail = [{ name: dock.home, item: languages("/")[locale] }];
    if (project) trail.push({ name: dock.work, item: languages("/work")[locale] });
    const label = String(title).replace(" | " + SITE.name, "");
    trail.push({ name: project?.title ?? label, item: url });
    graph.push({
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumbs",
      itemListElement: trail.map((step, index) => ({
        "@type": "ListItem",
        position: index + 1,
        ...step,
      })),
    });
  }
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
      mainEntityOfPage: { "@id": languages("/about")[locale] + "#page" },
      identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: SITE.orcid.split("/").at(-1), url: SITE.orcid },
      email: "mailto:" + SITE.email,
      jobTitle: SITE.role,
      description: LOCALE_COPY[locale].hero.bio,
      sameAs: Object.values(profiles),
    });
    graph.push({
      ...page,
      "@type": path === "/about" ? "ProfilePage" : "WebPage",
      mainEntity: { "@id": personId },
    });
    return graph;
  }

  const items = collectionItems(path, locale);
  if (items) {
    graph.push({
      ...page,
      "@type": "CollectionPage",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem", position: index + 1, item,
        })),
      },
    });
  } else if (project) {
    const credit = { "@type": "Person", "@id": personId, name: SITE.name };
    graph.push({
      ...page,
      "@type": "WebPage",
      mainEntity: {
        "@type": "SoftwareSourceCode",
        "@id": origin + path + "#code",
        name: project.title,
        description: project.subtitle,
        codeRepository: project.repoUrl,
        url: project.liveUrl,
        image: project.image && origin + project.image,
        [projectCredit(project.slug)]: credit,
      },
    });
  } else {
    graph.push({
      ...page,
      "@type": path === "/contact" ? "ContactPage" : "WebPage",
      about: { "@id": personId },
    });
  }
  return graph;
}
