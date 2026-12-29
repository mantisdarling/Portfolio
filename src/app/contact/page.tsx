"use client";

import { useState } from "react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ContactModal } from "@/components/chrome/ContactModal";
import { MetalButton } from "@/components/ui/MetalButton";
import { SITE } from "@/data/portfolio";

export default function ContactPage() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock onOpenContact={() => setOpen(true)} />
      <main className="wrap flex min-h-[100svh] flex-col justify-center pb-20 pt-28">
        <div className="max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
            <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] tabular-nums">
              06
            </span>
            <span>Contact</span>
          </div>
          <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em]">
            Let&apos;s connect.
          </h1>
          <p className="text-[15px] leading-relaxed text-[#8a8a85]">
            Open to conversations on open source, empirical research, AI
            security, or fundamental computational problems. Messages run
            through a Zod-validated, rate-limited, idempotent intake queue.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MetalButton onClick={() => setOpen(true)}>
              Open inquiry form
            </MetalButton>
            <a
              href={`mailto:${SITE.email}`}
              className="text-[14px] font-medium text-[#161615] underline decoration-[#c6c6c0] underline-offset-4 hover:decoration-[#161615]"
            >
              {SITE.email}
            </a>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#ebebe7] pt-6 text-[13px] text-[#8a8a85]">
            {SITE.altEmails.map((em) => (
              <a key={em} href={`mailto:${em}`} className="hover:text-[#161615]">
                {em}
              </a>
            ))}
          </div>
        </div>
      </main>
      <ContactModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
