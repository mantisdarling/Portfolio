"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, FileDown, Quote } from "lucide-react";
import { PROFILE_CITATION, SPEAKER_BIO } from "@/data/portfolio";
import { localizeHref, type Locale } from "@/data/locales";
import { useSound } from "@/components/chrome/SoundProvider";

/**
 * Subtle quick-action bar for downloading a formatted one-page CV PDF
 * or copying the short speaker bio and BibTeX/ORCID citation.
 */
export function AboutActions({ locale = "en" }: { locale?: Locale }) {
  const { playChime, playTick } = useSound();
  const [copied, setCopied] = useState<"bio" | "citation" | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const copyText = async (kind: "bio" | "citation", value: string) => {
    try {
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(value);
      playChime();
      setCopied(kind);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(null);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // Clipboard write permission denied or unavailable.
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-2">
      <Link
        href={localizeHref("/cv?print=1", locale)}
        onClick={() => playTick()}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#161615] px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-85"
      >
        <FileDown size={14} />
        Download CV (PDF)
      </Link>

      <button
        type="button"
        onClick={() => copyText("bio", SPEAKER_BIO)}
        className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#f5f5f2] px-4 py-2 text-[12px] font-medium text-[#161615] transition-colors hover:bg-[#efefeb]"
      >
        {copied === "bio" ? <Check size={14} /> : <Copy size={14} />}
        {copied === "bio" ? "Bio copied" : "Copy Bio"}
      </button>

      <button
        type="button"
        onClick={() => copyText("citation", PROFILE_CITATION)}
        className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-[12px] font-medium text-[#161615] transition-colors hover:bg-[#f5f5f2]"
      >
        {copied === "citation" ? <Check size={14} /> : <Quote size={14} />}
        {copied === "citation" ? "Citation copied" : "Copy Citation"}
      </button>
    </div>
  );
}
