import Image from "next/image";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { AboutActions } from "@/components/sections/AboutActions";
import { CERTIFICATIONS, EXPERIENCE_HIGHLIGHTS, SITE } from "@/data/portfolio";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock />
      <main className="wrap pb-24 pt-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="mat relative aspect-[4/5] w-full bg-[#f5f5f2]">
              <Image
                src="/images/portrait.png"
                alt={SITE.name}
                fill
                sizes="(max-width: 768px) 100vw, 440px"
                className="object-cover object-top grayscale"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
              <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] tabular-nums">
                05
              </span>
              <span>About</span>
            </div>

            <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.025em]">
              {SITE.name}
            </h1>

            <div className="max-w-2xl space-y-4 text-[15px] leading-[1.65] text-[#161615]/85">
              {SITE.aboutBio.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <p className="text-[#8a8a85]">
                Long term, I&apos;m working toward building a proprietary operating
                system. Outside of code and research, I fly FPV drones in the
                MultiGP Drone Racing League under callsign{" "}
                <strong className="font-medium text-[#161615]">
                  MANTISDARLING (#50772)
                </strong>
                .
              </p>
            </div>

            <AboutActions />
          </div>
        </div>

        <div className="mt-20 grid gap-12 border-t border-[#ebebe7] pt-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-[13px] font-medium text-[#8a8a85]">
              Experience highlights
            </h2>
            <div className="mt-6 divide-y divide-[#ebebe7] border-y border-[#ebebe7]">
              {EXPERIENCE_HIGHLIGHTS.map((item) => (
                <div
                  key={`${item.org}-${item.role}`}
                  className="grid gap-1 py-5 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="sm:col-span-4">
                    <p className="text-[14px] font-medium">{item.org}</p>
                    <p className="font-mono text-[11px] text-[#8a8a85]">
                      {item.period}
                    </p>
                  </div>
                  <div className="sm:col-span-8">
                    <p className="text-[14px] font-medium">{item.role}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#8a8a85]">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="text-[13px] font-medium text-[#8a8a85]">
              Licenses &amp; certifications
            </h2>
            <ul className="mt-6 divide-y divide-[#ebebe7] border-y border-[#ebebe7]">
              {CERTIFICATIONS.map((cert) => (
                <li
                  key={cert.title}
                  className="flex items-start justify-between gap-4 py-3.5"
                >
                  <div>
                    <p className="text-[13px] font-medium">{cert.title}</p>
                    <p className="text-[12px] text-[#8a8a85]">{cert.issuer}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#8a8a85]">
                    {cert.date}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
