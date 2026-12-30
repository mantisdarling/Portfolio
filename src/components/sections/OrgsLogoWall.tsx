"use client";

import type { CSSProperties } from "react";
import styles from "./OrgsLogoWall.module.css";

interface OrgEntry {
  name: string;
  color: string;
  ink?: string;
  logo?: string;
  logoSize?: number;
  wordmark?: string;
  hideText?: boolean;
}

const ORGS: OrgEntry[] = [
  // Official downloaded monochrome SVGs (Simple Icons)
  { name: "NASA", color: "#0B3D91", logo: "/logos/nasa.svg", logoSize: 34, hideText: true },
  { name: "NVIDIA", color: "#76B900", logo: "/logos/nvidia.svg", logoSize: 22, wordmark: "font-extrabold uppercase tracking-[0.06em] text-[12px]" },
  { name: "Anthropic", color: "#D97757", logo: "/logos/anthropic.svg", logoSize: 18, wordmark: "font-semibold uppercase tracking-[0.08em] text-[11px]" },
  { name: "Y Combinator", color: "#FF6600", logo: "/logos/ycombinator.svg", logoSize: 18, wordmark: "font-semibold tracking-[-0.015em] text-[13px]" },
  { name: "Linux Foundation", color: "#003778", logo: "/logos/linux.svg", logoSize: 20, wordmark: "font-medium tracking-[-0.015em] text-[13px]" },
  { name: "GDG", color: "#4285F4", ink: "conic-gradient(from 45deg, #4285f4 0 25%, #34a853 25% 54%, #fbbc05 54% 70%, #ea4335 70%)", logo: "/logos/google.svg", logoSize: 17, wordmark: "font-medium tracking-[-0.015em] text-[14px]" },
  { name: "Google Cloud", color: "#4285F4", ink: "conic-gradient(from 45deg, #4285f4 0 37.5%, #34a853 37.5% 53%, #fbbc04 53% 69%, #ea4335 69%)", logo: "/logos/googlecloud.svg", logoSize: 19, wordmark: "font-medium tracking-[-0.015em] text-[13px]" },
  { name: "TCS", color: "#1951A0", logo: "/logos/tcs.svg", logoSize: 22, wordmark: "font-extrabold tracking-[0.12em] text-[13px]" },
  { name: "ORCID", color: "#A6CE39", logo: "/logos/orcid.svg", logoSize: 18, wordmark: "font-semibold tracking-[0.04em] text-[12px]" },
  { name: "GitHub", color: "#24292F", logo: "/logos/github.svg", logoSize: 18, wordmark: "font-semibold tracking-[-0.02em] text-[13px]" },
  { name: "Cloudflare", color: "#F38020", ink: "linear-gradient(115deg, #f38020 70%, #faae40 70%)", logo: "/logos/cloudflare.svg", logoSize: 21, wordmark: "font-semibold tracking-[-0.015em] text-[13px]" },
  { name: "QEMU", color: "#FF6600", logo: "/logos/qemu.svg", logoSize: 19, wordmark: "font-bold uppercase tracking-[0.06em] text-[12px]" },
  { name: "Electron", color: "#47848F", logo: "/logos/electron.svg", logoSize: 18, wordmark: "font-medium tracking-[-0.01em] text-[13px]" },
  { name: "FFmpeg", color: "#007808", logo: "/logos/ffmpeg.svg", logoSize: 18, wordmark: "font-semibold tracking-[-0.01em] text-[13px]" },
  { name: "React", color: "#61DAFB", logo: "/logos/react.svg", logoSize: 18, wordmark: "font-medium tracking-[-0.01em] text-[13px]" },
  { name: "Vite", color: "#9262F8", ink: "linear-gradient(135deg, #41d1ff, #bd34fe 75%)", logo: "/logos/vite.svg", logoSize: 18, wordmark: "font-medium tracking-[-0.01em] text-[13px]" },

  // Clean typographic wordmarks (zero fake icons)
  { name: "UT Austin", color: "#BF5700", wordmark: "font-serif text-[16px] tracking-[-0.01em]" },
  { name: "TACC", color: "#005F86", wordmark: "font-extrabold tracking-[0.14em] text-[13px]" },
  { name: "IIT Madras", color: "#8B1E3F", wordmark: "font-semibold tracking-[-0.02em] text-[14px]" },
  { name: "Rubin Observatory", color: "#007F86", wordmark: "font-medium tracking-[-0.02em] text-[14px]" },
  { name: "US Army DoD VDP", color: "#856300", wordmark: "font-bold uppercase tracking-[0.06em] text-[11px]" },
  { name: "UNICEF MUN", color: "#007DB8", wordmark: "font-semibold tracking-[0.02em] text-[13px]" },
  { name: "XY COMBINATOR", color: "#D33F25", wordmark: "font-bold tracking-[0.08em] text-[11px]" },
  { name: "alignerr", color: "#6452BA", wordmark: "font-semibold tracking-[-0.03em] text-[16px]" },
  { name: "SkillMe", color: "#007A70", wordmark: "font-bold tracking-[-0.025em] text-[15px]" },
  { name: "Open Source Connect", color: "#2762BC", wordmark: "font-semibold tracking-[-0.015em] text-[12px]" },
  { name: "Techfest IITB", color: "#1951A0", wordmark: "font-extrabold uppercase tracking-[0.05em] text-[11px]" },
  { name: "MultiGP", color: "#D2232A", wordmark: "font-extrabold italic tracking-[-0.03em] text-[15px]" },
  { name: "Clifford Chance", color: "#783C87", wordmark: "font-serif font-medium tracking-[0.01em] text-[13px]" },
  { name: "WHITE & CASE", color: "#005A70", wordmark: "font-bold tracking-[0.05em] text-[11px]" },
];

/**
 * Keep the original SVG silhouettes and typography. Each accent is local to its entry.
 */
export function OrgsLogoWall() {
  return (
    <div className="mt-12 flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-8">
      {ORGS.map((org) => (
        <div
          key={org.name}
          title={org.name}
          className={styles.entry}
          style={{ "--brand": org.color } as CSSProperties}
        >
          {org.logo && (
            <span
              role={org.hideText ? "img" : undefined}
              aria-label={org.hideText ? org.name : undefined}
              aria-hidden={!org.hideText}
              className={styles.mark}
              style={{
                width: org.logoSize ?? 18,
                height: org.logoSize ?? 18,
                maskImage: `url(${org.logo})`,
                backgroundImage: org.ink,
              }}
            />
          )}
          {!org.hideText && <span className={org.wordmark}>{org.name}</span>}
        </div>
      ))}
    </div>
  );
}
