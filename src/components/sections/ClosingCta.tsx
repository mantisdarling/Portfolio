"use client";
import { useMotionPreference } from "@/components/chrome/MotionProvider";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { BuddySeat } from "@/components/chrome/ChromeMascot";
import { MetalButton } from "@/components/ui/MetalButton";
import { LOCALE_COPY, type Locale } from "@/data/locales";

interface ClosingCtaProps {
  onOpenContact: () => void;
  locale?: Locale;
}

import { SceneVideo } from "@/components/ui/SceneVideo";
import { SITE } from "@/data/portfolio";

export function ClosingCta({ onOpenContact, locale = "en" }: ClosingCtaProps) {
  const copy = LOCALE_COPY[locale].closing;
  const { reduced } = useMotionPreference();
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "end end"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  const [status, setStatus] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setStatus({ en: "Copied", hi: "कॉपी हुआ", ru: "Скопировано" }[locale]);
    } catch {
      setStatus(
        {
          en: "Select the email to copy it",
          hi: "ईमेल चुनकर कॉपी करें",
          ru: "Выделите адрес для копирования",
        }[locale],
      );
    }
  }
  return (
    <section
      ref={section}
      className="relative isolate overflow-hidden bg-[#101919] text-white"
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{ scale: reduced ? 1 : scale }}
      >
        <SceneVideo name="footer-meadow" className="size-full object-cover" />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(0deg,#101919,transparent 40%),linear-gradient(90deg,#091417ed,#0c1719a6 55%,#09141742)",
        }}
      />
      <div className="wrap flex min-h-[70svh] flex-col items-start justify-center gap-6 py-16 md:py-24">
        <BuddySeat
          id="cta"
          size={76}
          line={copy.buddyLine}
          textClassName="font-darling text-[12px] max-w-[26ch] text-white"
        />
        <motion.h2
          initial={false}
          whileInView={reduced ? {} : { y: [18, 0], opacity: [0.7, 1] }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="text-[clamp(2.25rem,6.2vw,6rem)] leading-[1.03] font-medium tracking-[-.05em] max-w-full break-words"
        >
          {copy.lineOne.join(" ")} <br />
          {copy.lineTwo.join(" ")}
        </motion.h2>
        <p className="max-w-[44ch] leading-relaxed text-white/95">
          {locale === "en"
            ? "Working on a kernel, a research question or an open-source project? Tell me what you’re building."
            : copy.subcopy}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <MetalButton onClick={onOpenContact}>{copy.cta}</MetalButton>
          <div className="flex flex-wrap items-center gap-3">
            <span className="select-all font-medium">{SITE.email}</span>
            <button
              onClick={copyEmail}
              className="border border-white/50 bg-black/25 rounded-full text-sm px-4 py-3 hover:bg-white hover:text-black"
              aria-live="polite"
            >
              {status ||
                { en: "Copy", hi: "कॉपी करें", ru: "Копировать" }[locale]}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
