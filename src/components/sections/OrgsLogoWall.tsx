"use client";

import type { Locale } from "@/data/locales";
import Image from "next/image";

interface OrgEntry {
  name: string;
  logo?: string;
  logoSize?: number;
  wordmark?: string;
  hideText?: boolean;
}

const ORGS: OrgEntry[] = [
  // Official downloaded monochrome SVGs (Simple Icons)
  { name: "NASA", logo: "/logos/nasa.svg", logoSize: 34, hideText: true },
  {
    name: "NVIDIA",
    logo: "/logos/nvidia.svg",
    logoSize: 22,
    wordmark: "font-extrabold uppercase tracking-[0.06em] text-[12px]",
  },
  {
    name: "Anthropic",
    logo: "/logos/anthropic.svg",
    logoSize: 18,
    wordmark: "font-semibold uppercase tracking-[0.08em] text-[11px]",
  },
  {
    name: "Y Combinator",
    logo: "/logos/ycombinator.svg",
    logoSize: 18,
    wordmark: "font-semibold tracking-[-0.015em] text-[13px]",
  },
  {
    name: "Linux Foundation",
    logo: "/logos/linux.svg",
    logoSize: 20,
    wordmark: "font-medium tracking-[-0.015em] text-[13px]",
  },
  {
    name: "GDG",
    logo: "/logos/google.svg",
    logoSize: 17,
    wordmark: "font-medium tracking-[-0.015em] text-[14px]",
  },
  {
    name: "Google Cloud",
    logo: "/logos/googlecloud.svg",
    logoSize: 19,
    wordmark: "font-medium tracking-[-0.015em] text-[13px]",
  },
  {
    name: "TCS",
    logo: "/logos/tcs.svg",
    logoSize: 22,
    wordmark: "font-extrabold tracking-[0.12em] text-[13px]",
  },
  {
    name: "ORCID",
    logo: "/logos/orcid.svg",
    logoSize: 18,
    wordmark: "font-semibold tracking-[0.04em] text-[12px]",
  },
  {
    name: "GitHub",
    logo: "/logos/github.svg",
    logoSize: 18,
    wordmark: "font-semibold tracking-[-0.02em] text-[13px]",
  },
  {
    name: "Cloudflare",
    logo: "/logos/cloudflare.svg",
    logoSize: 21,
    wordmark: "font-semibold tracking-[-0.015em] text-[13px]",
  },
  {
    name: "QEMU",
    logo: "/logos/qemu.svg",
    logoSize: 19,
    wordmark: "font-bold uppercase tracking-[0.06em] text-[12px]",
  },
  {
    name: "Electron",
    logo: "/logos/electron.svg",
    logoSize: 18,
    wordmark: "font-medium tracking-[-0.01em] text-[13px]",
  },
  {
    name: "FFmpeg",
    logo: "/logos/ffmpeg.svg",
    logoSize: 18,
    wordmark: "font-semibold tracking-[-0.01em] text-[13px]",
  },
  {
    name: "React",
    logo: "/logos/react.svg",
    logoSize: 18,
    wordmark: "font-medium tracking-[-0.01em] text-[13px]",
  },
  {
    name: "Vite",
    logo: "/logos/vite.svg",
    logoSize: 18,
    wordmark: "font-medium tracking-[-0.01em] text-[13px]",
  },

  // Clean typographic wordmarks (zero fake icons)
  { name: "UT Austin", wordmark: "font-serif text-[16px] tracking-[-0.01em]" },
  { name: "TACC", wordmark: "font-extrabold tracking-[0.14em] text-[13px]" },
  {
    name: "IIT Madras",
    wordmark: "font-semibold tracking-[-0.02em] text-[14px]",
  },
  {
    name: "Rubin Observatory",
    wordmark: "font-medium tracking-[-0.02em] text-[14px]",
  },
  {
    name: "US Army DoD VDP",
    wordmark: "font-bold uppercase tracking-[0.06em] text-[11px]",
  },
  {
    name: "UNICEF MUN",
    wordmark: "font-semibold tracking-[0.02em] text-[13px]",
  },
  {
    name: "XY COMBINATOR",
    wordmark: "font-bold tracking-[0.08em] text-[11px]",
  },
  {
    name: "alignerr",
    wordmark: "font-semibold tracking-[-0.03em] text-[16px]",
  },
  { name: "SkillMe", wordmark: "font-bold tracking-[-0.025em] text-[15px]" },
  {
    name: "Open Source Connect",
    wordmark: "font-semibold tracking-[-0.015em] text-[12px]",
  },
  {
    name: "Techfest IITB",
    wordmark: "font-extrabold uppercase tracking-[0.05em] text-[11px]",
  },
  {
    name: "MultiGP",
    wordmark: "font-extrabold italic tracking-[-0.03em] text-[15px]",
  },
  { name: "White & Case" },
  {
    name: "Clifford Chance",
    wordmark: "font-serif font-medium tracking-[0.01em] text-[13px]",
  },
  { name: "WHITE & CASE", wordmark: "font-bold tracking-[0.05em] text-[11px]" },
];

/**
 * Monochrome brand wall: renders real official SVG logos where available
 * and clean typographic wordmarks (zero fake icons) for the rest.
 */
const groups = [
  {
    label: {
      en: "Research and education",
      hi: "शोध और शिक्षा",
      ru: "Наука и образование",
    },
    names: ["UT Austin", "TACC", "IIT Madras"],
  },
  {
    label: { en: "Professional roles", hi: "पेशेवर भूमिकाएँ", ru: "Работа" },
    names: ["XY COMBINATOR", "alignerr", "SkillMe"],
  },
  {
    label: {
      en: "Communities and programs",
      hi: "समुदाय और कार्यक्रम",
      ru: "Сообщества и программы",
    },
    names: [
      "US Army DoD VDP",
      "UNICEF MUN",
      "Rubin Observatory",
      "NASA",
      "MultiGP",
      "Open Source Connect",
      "Techfest IITB",
      "GDG",
      "Y Combinator",
      "Linux Foundation",
    ],
  },
  {
    label: {
      en: "Courses and virtual experience",
      hi: "पाठ्यक्रम और वर्चुअल अनुभव",
      ru: "Курсы и виртуальные стажировки",
    },
    names: ["White & Case", "Clifford Chance", "TCS"],
  },
  {
    label: {
      en: "Tools and platforms",
      hi: "उपकरण और प्लेटफ़ॉर्म",
      ru: "Инструменты и платформы",
    },
    names: [
      "GitHub",
      "ORCID",
      "QEMU",
      "Cloudflare",
      "Electron",
      "FFmpeg",
      "React",
      "Vite",
      "Google Cloud",
      "NVIDIA",
      "Anthropic",
    ],
  },
];

export function OrgsLogoWall({ locale }: { locale: Locale }) {
  return (
    <div className="mt-8 grid w-full max-w-5xl gap-4 md:grid-cols-2">
      {groups.map((group) => (
        <div
          key={group.label.en}
          className="rounded-3xl border border-black/10 p-3 md:p-5"
        >
          <h3 className="mb-3 text-sm font-medium">{group.label[locale]}</h3>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:gap-x-6 md:gap-y-4">
            {ORGS.filter((org) => group.names.includes(org.name)).map((org) => (
              <div
                key={org.name}
                title={org.name}
                className="flex items-center gap-2 whitespace-nowrap text-[#161615] opacity-75 transition-opacity duration-200 hover:opacity-100"
              >
                {org.logo && (
                  <Image
                    src={org.logo}
                    alt={`${org.name} logo`}
                    width={org.logoSize ?? 18}
                    height={org.logoSize ?? 18}
                    loading="lazy"
                    unoptimized
                    className="shrink-0 object-contain"
                  />
                )}
                {!org.hideText && (
                  <span className={org.wordmark}>{org.name}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
