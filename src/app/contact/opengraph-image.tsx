import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Contact | mantisdarling.in";

export default function OpenGraphImage() {
  return renderOgCard({
    badge: "06 / CONTACT",
    title: "Let's connect.",
    subtitle:
      "Open to conversations on open source, empirical research, AI security, and fundamental CS.",
  });
}
