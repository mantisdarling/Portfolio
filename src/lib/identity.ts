import { SITE } from "@/data/portfolio";
import { origin } from "./siteOrigin";

export const personId = origin + "/#person";
export const profiles = {
  ORCID: SITE.orcid,
  GitHub: SITE.github,
  LinkedIn: SITE.linkedin,
  X: SITE.x,
  Bluesky: SITE.bluesky,
  "Google Developer Program": SITE.googleDev,
};

// Keep credits independent of translated role labels.
export function projectCredit(slug: string) {
  return slug === "neurosched" || slug === "techfest-iitb-parallax" ? "creator" : "contributor";
}
