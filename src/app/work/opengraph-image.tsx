import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Selected Work | mantisdarling.in";

export default function OpenGraphImage() {
  return renderOgCard({
    badge: "02 / SELECTED WORK",
    title: "Research, ventures & systems built in the open.",
    subtitle:
      "NeuroSched, Idiot Box, Techfest Parallax, her-story, and wonderBroadcast.",
  });
}
