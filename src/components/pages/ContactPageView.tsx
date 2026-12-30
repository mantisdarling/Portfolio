"use client";

import { SceneVideo } from "@/components/ui/SceneVideo";
import { useState } from "react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ContactModal } from "@/components/chrome/ContactModal";
import { MetalButton } from "@/components/ui/MetalButton";
import { LOCALE_COPY, type Locale } from "@/data/locales";
import { SITE } from "@/data/portfolio";

export function ContactPageView({ locale = "en" }: { locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const copy = LOCALE_COPY[locale].pages.contact;

  return (
    <div className="relative isolate min-h-screen bg-[#101919] text-white">
      <FloatingDock locale={locale} onOpenContact={() => setOpen(true)} />
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <SceneVideo name="footer-meadow" className="size-full object-cover" />
        <div className="absolute inset-0 bg-black/65 md:bg-linear-to-r md:from-[#091519]/95 md:via-[#091519]/80 md:to-black/15" />
      </div>
      <main className="wrap flex min-h-[100svh] flex-col justify-center pb-20 pt-28">
        <div className="max-w-xl space-y-6">
          <div className="inline-flex items-center rounded-full border border-black/[0.06] bg-white text-black px-3.5 py-1.5 text-[13px] font-medium">
            <span>{copy.pill}</span>
          </div>
          <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em]">
            {copy.heading}
          </h1>
          <p className="text-[15px] leading-relaxed text-white/90">
            {copy.intro}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MetalButton onClick={() => setOpen(true)}>
              {copy.openForm}
            </MetalButton>
            <a
              href={`mailto:${SITE.email}`}
              className="text-[14px] font-medium text-white underline decoration-[#c6c6c0] underline-offset-4 hover:decoration-white"
            >
              {SITE.email}
            </a>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/30 pt-6 text-[13px] text-white/90">
            {SITE.altEmails.map((em) => (
              <a key={em} href={`mailto:${em}`} className="hover:underline">
                {em}
              </a>
            ))}
          </div>
        </div>
      </main>
      <ContactModal locale={locale} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
