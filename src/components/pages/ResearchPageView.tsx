import { ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ArchitectureTelemetryPanel } from "@/components/sections/ArchitectureTelemetryPanel";
import { localizeHref, LOCALE_COPY, type Locale } from "@/data/locales";
import { SITE } from "@/data/portfolio";

export function ResearchPageView({ locale = "en" }: { locale?: Locale }) {
  const copy = LOCALE_COPY[locale].pages.research;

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
          <p className="mt-4 text-[15px] leading-relaxed text-[#686864]">
            {copy.intro}
          </p>
        </div>

        <a
          href={SITE.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bounce-card mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-[#f5f5f2] p-7"
        >
          <div>
            <p className="text-[12px] font-medium text-[#686864]">
              {copy.essayMeta}
            </p>
            <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] sm:text-2xl">
              {copy.essayTitle}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium shadow-sm">
            {copy.readEssay} <ArrowUpRight size={14} />
          </span>
        </a>

        <ArchitectureTelemetryPanel locale={locale} variant="hetdex" />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {[
            ["Rubin Observatory", "Citizen science · Deep-field observations", "नागरिक विज्ञान · गहरे आकाश का अवलोकन", "Гражданская наука · Наблюдения глубоких полей", "/gallery#g6"],
            ["DoD VDP", "Independent vulnerability disclosure through a public program", "सार्वजनिक कार्यक्रम में स्वतंत्र सुरक्षा रिपोर्टिंग", "Независимое участие в открытой программе раскрытия уязвимостей", "/about"],
            ["NeuroSched","Operating systems · Compare two scheduling policies","ऑपरेटिंग सिस्टम · दो नीतियों की तुलना","Операционные системы · Сравнение планировщиков","/projects/neurosched"],
            ["HETDEX","Research collaboration · University of Texas at Austin","शोध सहयोग · टेक्सस विश्वविद्यालय, ऑस्टिन","Научное сотрудничество · Техасский университет в Остине","/about"],
          ].map(([title,en,hi,ru,path]) => <a key={title} className="bounce-card rounded-3xl p-6" href={localizeHref(path!,locale)}>
            <h3 className="text-xl font-medium">{title} ↗</h3>
            <p className="mt-2 text-sm text-[#686864]">{{en,hi,ru}[locale]}</p>
          </a>)}
        </div>
      </main>
    </div>
  );
}
