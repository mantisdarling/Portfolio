import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Research & Policy | mantisdarling.in";

export default function OpenGraphImage() {
  return renderOgCard({
    badge: "03 / RESEARCH & POLICY",
    title: "Empirical research where AI, security & policy collide.",
    subtitle:
      "UT Austin TACC (HETDEX), NASA Dark Energy Explorers, Rubin Observatory, and U.S. DoD VDP.",
    accent: "#0f766e",
  });
}
