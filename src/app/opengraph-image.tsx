import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Harṣẖit (Mantis Dave) K | mantisdarling.in";

export default function OpenGraphImage() {
  return renderOgCard({
    badge: "00 / EMPIRICAL RESEARCHER",
    title: "Bitten by curiosity, tangled in code.",
    subtitle:
      "Data Science at IIT Madras, UT Austin (HETDEX & TACC), AI systems, offensive security, and OS development.",
  });
}
