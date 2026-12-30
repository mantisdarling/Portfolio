import type { MetadataRoute } from "next";
import { paths, languages } from "@/lib/pageMetadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) => {
    const urls = languages(path);
    return [urls.en, urls.hi, urls.ru].map((url) => ({
      url,
      alternates: { languages: urls },
    }));
  });
}
