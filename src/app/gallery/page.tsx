import Image from "next/image";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import { GALLERY_ITEMS } from "@/data/portfolio";

export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock />

      <main className="wrap pb-24 pt-28">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.06] bg-white px-2 py-1 pr-3 text-[13px] font-medium">
            <span className="rounded-full bg-[#efefeb] px-2 py-0.5 font-mono text-[11px] tabular-nums">
              04
            </span>
            <span>Archive</span>
          </div>
          <h1 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.025em]">
            Mission passes, MUN credentials &amp; visual artifacts.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#8a8a85]">
            Collected artifacts across space exploration, policy debates,
            empirical research, and systems engineering.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className="bounce-card group flex flex-col overflow-hidden rounded-[1.5rem] p-3"
            >
              {item.image ? (
                <div className="mat relative aspect-[4/3] w-full bg-[#f5f5f2]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 440px"
                    className="object-contain p-3 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              ) : (
                <div className="mat">
                  <ProjectArtwork
                    title={item.title}
                    label={`${item.tag} · ${item.year}`}
                    accent={item.accent}
                    pattern={
                      idx % 5 === 0
                        ? "grid"
                        : idx % 5 === 1
                          ? "bars"
                          : idx % 5 === 2
                            ? "diagonal"
                            : idx % 5 === 3
                              ? "radial"
                              : "signal"
                    }
                    className="aspect-[4/3] w-full"
                  />
                </div>
              )}

              <div className="flex items-center justify-between gap-3 px-2 pb-1 pt-4">
                <div>
                  <h2 className="text-[14px] font-medium text-[#161615]">
                    {item.title}
                  </h2>
                  <p className="text-[12px] text-[#8a8a85]">{item.tag}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#8a8a85] tabular-nums">
                  {item.year}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
