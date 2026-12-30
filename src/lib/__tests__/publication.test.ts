import { expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { languages, paths, pageMetadata } from "../pageMetadata";
import { caseStudies } from "../../data/caseStudies";
import { GALLERY_ITEMS } from "../../data/portfolio";
import { NextRequest } from "next/server";
import { proxy } from "../../proxy";
import sitemap from "@/app/sitemap";

it("publishes unique metadata and real revision dates for all sitemap URLs", () => {
  const entries = sitemap();
  const titles = new Set();
  const descriptions = new Set();
  for (const path of paths) {
    for (const locale of ["en", "hi", "ru"] as const) {
      const meta = pageMetadata(path, locale);
      const entry = entries.find(e => e.url === languages(path)[locale]);
      expect(entry?.alternates?.languages).toEqual(meta.alternates?.languages);
      expect(Date.parse(String(entry?.lastModified))).toBeLessThanOrEqual(Date.now());
      expect(meta.openGraph).toMatchObject({ title: meta.title, description: meta.description });
      expect(meta.twitter).toMatchObject({ title: meta.title, description: meta.description });
      titles.add(meta.title);
      descriptions.add(meta.description);
    }
  }
  expect(titles.size).toBe(entries.length);
  expect(descriptions.size).toBe(entries.length);
});

it("redirects language aliases to canonical URLs without losing query parameters", async () => {
  for (const path of paths) {
    for (const prefix of ["en", "EN", "Hi", "RU"] as const) {
      const locale = prefix.toLowerCase() as "en" | "hi" | "ru";
      const alias = "/" + prefix + (path === "/" ? "" : path);
      const req = new NextRequest("https://www.mantisdarling.in" + alias + "?ref=abc", {
        headers: { host: "www.mantisdarling.in" },
      });
      const response = await proxy(req);
      const canonical = languages(path)[locale];
      expect(response.status).toBe(308);
      expect(response.headers.get("location")).toBe(canonical + "?ref=abc");
      expect(pageMetadata(path, prefix)).toEqual(pageMetadata(path, locale));
    }
  }
});

it("gives every localized page its own canonical URL and shared language links", () => {
  const urls = new Set();
  for (const path of paths)
    for (const locale of ["en", "hi", "ru"] as const) {
      const meta = pageMetadata(path, locale);
      expect(meta.alternates?.canonical).toBe(languages(path)[locale]);
      expect(meta.alternates?.languages).toEqual(languages(path));
      expect(meta.description).toBeTruthy();
      urls.add(meta.alternates?.canonical);
    }
  expect(urls.size).toBe(3 * paths.length);
});
it("ships project and gallery artwork, responsive videos and a CV", () => {
  for (const item of GALLERY_ITEMS)
    if (item.image || item.coverPhoto)
      expect(existsSync("public" + (item.image || item.coverPhoto))).toBe(true);
  for (const locale of ["en", "hi", "ru"] as const)
    for (const project of caseStudies(locale)) {
      expect(project.takeaway).toBeTruthy();
      expect(existsSync("public" + project.image)).toBe(true);
    }
  for (const name of [
    "arctic-drone",
    "clip-jumpshare",
    "footer-meadow",
    "space-city",
  ])
    for (const suffix of ["mobile.mp4", "wide.mp4", "poster.jpg"])
      expect(
        statSync("public/videos/web/" + name + "-" + suffix).size,
      ).toBeGreaterThan(100);
  expect(statSync("public/mantis-dave-cv.pdf").size).toBeGreaterThan(1000);
});
