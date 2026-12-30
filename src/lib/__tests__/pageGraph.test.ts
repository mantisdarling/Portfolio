import { expect, it } from "vitest";
import { SUPPORTED_LOCALES } from "@/data/locales";
import { languages, paths } from "../pageMetadata";
import { pageGraph } from "../pageGraph";

it("scopes the site identity and breadcrumbs to the correct pages", () => {
  for (const locale of SUPPORTED_LOCALES) {
    for (const path of paths) {
      const graph = pageGraph(path, locale);
      const url = languages(path)[locale];
      const page = graph.find(node => node["@id"] === url + "#page");
      expect(page).toMatchObject({ url, inLanguage: locale });
      expect(page?.["@type"] === "ProfilePage").toBe(path === "/about");
      expect(graph.some(node => node["@type"] === "WebSite")).toBe(path === "/" && locale === "en");
      if (path === "/") continue;
      const crumbs = graph.find(node => node["@type"] === "BreadcrumbList");
      const links = path.startsWith("/projects/") ? ["/", "/work", path] : ["/", path];
      expect(crumbs?.itemListElement).toMatchObject(links.map((link, index) => ({
        item: languages(link)[locale], position: index + 1,
      })));
    }
  }
});

it("preserves contributor credits across languages and skips missing projects", () => {
  for (const locale of SUPPORTED_LOCALES) {
    for (const slug of ["wonderbroadcast", "idiot-box", "her-story"]) {
      const page = pageGraph("/projects/" + slug, locale).at(-1);
      expect(page?.mainEntity).toHaveProperty("contributor.name", "Mantis Dave");
      expect(page?.mainEntity).not.toHaveProperty("creator");
    }
    expect(pageGraph("/projects/neurosched", locale).at(-1)?.mainEntity).toHaveProperty("creator");
    expect(pageGraph("/projects/missing", locale)).toEqual([]);
  }
});
