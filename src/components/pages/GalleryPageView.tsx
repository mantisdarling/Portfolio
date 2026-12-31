import Image from "next/image";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ProjectArtwork } from "@/components/ui/ProjectArtwork";
import { LOCALE_COPY, type Locale } from "@/data/locales";
import { galleryItems } from "@/data/fieldCopy";

export function GalleryPageView({ locale = "en" }: { locale?: Locale }) {
  const copy = LOCALE_COPY[locale].pages.gallery;

  return (
    <div className="min-h-screen bg-white text-[#161615]">
      <FloatingDock locale={locale} />

      <main className="wrap pb-24 pt-28">
        <div className="max-w-2xl">
          <div className="inline-flex items-center rounded-full border border-black/[0.06] bg-white px-3.5 py-1.5 text-[13px] font-medium">
            <span>{copy.pill}</span>
          </div>
          <h1 className="mt-5 text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.025em]">
            {copy.heading}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#8a8a85]">
            {copy.intro}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {galleryItems(locale).map((item, idx) => (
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
                    photo={item.coverPhoto}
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
