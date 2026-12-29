import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Archive | mantisdarling.in";

export default function OpenGraphImage() {
  return renderOgCard({
    badge: "04 / ARCHIVE",
    title: "Mission passes, MUN credentials & visual artifacts.",
    subtitle:
      "NASA Dragonfly, UNICEF UNGDS MUN 2026, GENZ III MUN New Zealand, and engineering studies.",
    accent: "#9b4bdb",
  });
}
