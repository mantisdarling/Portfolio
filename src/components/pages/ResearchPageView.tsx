import { Spectrum } from "@/components/sections/Spectrum";
import { ArrowUpRight } from "lucide-react";
import { FloatingDock } from "@/components/chrome/FloatingDock";
import { ArchitectureTelemetryPanel } from "@/components/sections/ArchitectureTelemetryPanel";
import { localizeHref, LOCALE_COPY, type Locale } from "@/data/locales";
import { EXPERIENCE_HIGHLIGHTS, SITE } from "@/data/portfolio";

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
            {
              {
                en: "I collaborate on HETDEX research at UT Austin, participate in citizen science with Rubin Observatory and independently report security issues through the DoD disclosure program.",
                hi: "मैं UT Austin के HETDEX शोध, Rubin Observatory के नागरिक विज्ञान और DoD के सार्वजनिक रिपोर्टिंग कार्यक्रम में स्वतंत्र सुरक्षा शोध पर काम करता हूँ।",
                ru: "Сотрудничаю с UT Austin в HETDEX, участвую в гражданской науке обсерватории Rubin и независимо сообщаю о проблемах безопасности через программу DoD.",
              }[locale]
            }
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {EXPERIENCE_HIGHLIGHTS.filter((a) =>
            [
              "US Army (DoD VDP)",
              "The University of Texas at Austin",
              "SkillMe",
              "Alignerr",
            ].includes(a.org),
          )
            .sort(
              (a, b) =>
                ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].indexOf(
                  a.period.slice(0, 3),
                ) -
                ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].indexOf(
                  b.period.slice(0, 3),
                ),
            )
            .map((a) => (
              <details
                key={a.org}
                className="rounded-2xl border border-black/10 p-4 text-sm open:basis-full"
              >
                <summary className="cursor-pointer">
                  {a.period.split(" to ")[0]} · {a.org}
                </summary>
                <p className="mt-3 font-medium">{a.role}</p>
                <p className="mt-2 max-w-xl leading-relaxed">{a.summary}</p>
              </details>
            ))}
        </div>
        <Spectrum locale={locale} />
        <ArchitectureTelemetryPanel locale={locale} variant="hetdex" />
        <h2 className="mt-14 text-3xl tracking-tight">
          {{ en: "Writing", hi: "लेख", ru: "Публикации" }[locale]}
        </h2>
        <a
          href={SITE.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bounce-card mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] bg-[#f5f5f2] p-7"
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

        <h2 className="mt-14 text-3xl tracking-tight">
          {
            {
              en: "Research and participation",
              hi: "शोध और भागीदारी",
              ru: "Исследования и участие",
            }[locale]
          }
        </h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {[
            [
              "Rubin Observatory",
              "Citizen science · Deep-field observations",
              "नागरिक विज्ञान · गहरे आकाश का अवलोकन",
              "Гражданская наука · Наблюдения глубоких полей",
              "/gallery#g6",
            ],
            [
              "DoD VDP",
              "Independent vulnerability disclosure through a public program",
              "सार्वजनिक कार्यक्रम में स्वतंत्र सुरक्षा रिपोर्टिंग",
              "Независимое участие в открытой программе раскрытия уязвимостей",
              "/about",
            ],
            [
              "NeuroSched",
              "Operating systems · Compare two scheduling policies",
              "ऑपरेटिंग सिस्टम · दो नीतियों की तुलना",
              "Операционные системы · Сравнение планировщиков",
              "/projects/neurosched",
            ],
            [
              "HETDEX",
              "Research collaboration · University of Texas at Austin",
              "शोध सहयोग · टेक्सस विश्वविद्यालय, ऑस्टिन",
              "Научное сотрудничество · Техасский университет в Остине",
              "/about",
            ],
          ].map(([title, en, hi, ru, path]) => (
            <a
              key={title}
              className="bounce-card rounded-3xl p-6"
              href={localizeHref(path!, locale)}
            >
              <h3 className="text-xl font-medium">{title} ↗</h3>
              <p className="mt-2 text-sm text-[#686864]">
                {{ en, hi, ru }[locale]}
              </p>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
