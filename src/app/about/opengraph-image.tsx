import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "About | mantisdarling.in";

export default function OpenGraphImage() {
  return renderOgCard({
    badge: "05 / ABOUT & CREDENTIALS",
    title: "Harṣẖit (Mantis Dave) K",
    subtitle:
      "IIT Madras Data Science, OSSU Computer Science, Replicathon Star Performer, and MultiGP FPV Pilot #50772.",
  });
}
