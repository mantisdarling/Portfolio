import type { MetadataRoute } from "next";
import { paths, languages } from "@/lib/pageMetadata";

// Significant structured-data revisions (1993ad6 and 3a64467), not build times.
// Update the affected entry when page content or structured data changes.
const identityRevision = "2026-12-31T04:29:35+05:30";
const pageRevision = "2026-12-31T04:33:14+05:30";
const revisions: Record<string, string> = {
  "/": identityRevision,
  "/about": pageRevision,
  "/research": pageRevision,
  "/cv": pageRevision,
  "/contact": pageRevision,
  "/work": pageRevision,
  "/gallery": pageRevision,
  "/projects/neurosched": pageRevision,
  "/projects/idiot-box": pageRevision,
  "/projects/techfest-iitb-parallax": pageRevision,
  "/projects/her-story": pageRevision,
  "/projects/wonderbroadcast": pageRevision,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) => {
    const urls = languages(path);
    return [urls.en, urls.hi, urls.ru].map((url) => ({
      url,
      lastModified: url !== urls.en && path !== "/contact" ? "2026-12-31T15:00:00+05:30" : revisions[path],
      alternates: { languages: urls },
    }));
  });
}
