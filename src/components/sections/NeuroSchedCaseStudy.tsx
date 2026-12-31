import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/data/locales";

const source = "https://github.com/mantisdarling/NeuroSched/blob/c6c09ffef2663706d30ab7fb1ee391173b98515a";
const results = [
  { baseline: 34.4, neural: 28.6, places: 2 },
  { baseline: 40.8, neural: 35, places: 2 },
  { baseline: 64, neural: 64, places: 0 },
];

const copy = {
  en: {
    benchmark: "QEMU benchmark",
    finding: "Shorter waits. Same total runtime.",
    method: "I booted the kernel in headless QEMU and ran both schedulers against the same synthetic workload of 10 mixed CPU- and I/O-bound tasks. The kernel logged the results over COM1.",
    metrics: ["Average wait", "Average turnaround", "Full workload"],
    baseline: "Round-robin",
    neural: "Neural + fallback",
    ticks: "ticks",
    interpretation: "In this run, tasks spent 5.8 fewer ticks waiting on average. Average turnaround, from arrival to completion, also fell by 5.8 ticks. The full workload still took 64 ticks. The neural scheduler fell back to round-robin 50 times.",
    evidence: "Published results",
    runner: "QEMU test script",
    build: "What I built",
    question: "Can a small neural network make better scheduling decisions inside a freestanding kernel?",
    parts: [
      ["x86 boot and diagnostics", "I wrote the assembly entry point and freestanding C kernel, enabled x87 floating-point support at boot, and added VGA and serial output."],
      ["Neural scheduling in C", "A 5–8–1 multilayer perceptron scores ready tasks from wait time, remaining CPU burst, priority, I/O classification and yield count. Inference runs inside the kernel without libc or heap allocation."],
      ["Round-robin fallback", "When the best score falls below 0.65, the scheduler uses round-robin for that tick. The kernel also runs round-robin on its own to provide a baseline."],
    ],
  },
  hi: {
    benchmark: "QEMU बेंचमार्क",
    finding: "प्रतीक्षा कम हुई। कुल समय वही रहा।",
    method: "मैंने QEMU में बिना ग्राफ़िकल विंडो के कर्नेल बूट किया। दोनों शेड्यूलर ने CPU और I/O पर निर्भर 10 कृत्रिम कार्यों का वही समूह चलाया। कर्नेल ने परिणाम COM1 पर दर्ज किए।",
    metrics: ["औसत प्रतीक्षा", "पूरा होने तक औसत समय", "पूरे कार्यभार का समय"],
    baseline: "राउंड रॉबिन",
    neural: "न्यूरल + फ़ॉलबैक",
    ticks: "टिक",
    interpretation: "इस परीक्षण में कार्यों ने औसतन 5.8 टिक कम प्रतीक्षा की। कार्य के आने से पूरा होने तक का औसत समय भी 5.8 टिक घटा। पूरा समूह 64 टिक में ही समाप्त हुआ। न्यूरल शेड्यूलर ने 50 बार राउंड रॉबिन का उपयोग किया।",
    evidence: "प्रकाशित परिणाम",
    runner: "QEMU परीक्षण स्क्रिप्ट",
    build: "मैंने क्या बनाया",
    question: "क्या एक छोटा न्यूरल नेटवर्क स्वतंत्र कर्नेल के अंदर बेहतर शेड्यूलिंग कर सकता है?",
    parts: [
      ["x86 बूट और निदान", "मैंने असेंबली एंट्री पॉइंट और स्वतंत्र C कर्नेल लिखा, बूट के समय x87 फ़्लोटिंग-पॉइंट सपोर्ट चालू किया और VGA तथा सीरियल आउटपुट जोड़ा।"],
      ["C में न्यूरल शेड्यूलर", "5–8–1 MLP तैयार कार्यों को प्रतीक्षा, शेष CPU समय, प्राथमिकता, I/O वर्ग और छोड़ी गई CPU बारियों की संख्या के आधार पर स्कोर देता है। अनुमान कर्नेल में libc या हीप आवंटन के बिना चलता है।"],
      ["राउंड रॉबिन फ़ॉलबैक", "सबसे अच्छा स्कोर 0.65 से नीचे होने पर उस टिक में राउंड रॉबिन चलता है। तुलना के लिए कर्नेल अलग से केवल राउंड रॉबिन भी चलाता है।"],
    ],
  },
  ru: {
    benchmark: "Тест в QEMU",
    finding: "Ожидание сократилось. Общее время осталось прежним.",
    method: "Я загрузил ядро в QEMU без графического интерфейса и проверил оба планировщика на одной синтетической нагрузке из 10 задач с упором на ЦП или ввод-вывод. Ядро вывело результаты через COM1.",
    metrics: ["Среднее ожидание", "Среднее время до завершения", "Полная нагрузка"],
    baseline: "Циклический",
    neural: "Нейросеть + резерв",
    ticks: "тактов",
    interpretation: "В этом тесте среднее ожидание сократилось на 5,8 такта. Среднее время от поступления задачи до её завершения также сократилось на 5,8 такта. Вся нагрузка заняла те же 64 такта. Нейросетевой планировщик 50 раз переключался на циклический.",
    evidence: "Опубликованные результаты",
    runner: "Скрипт теста QEMU",
    build: "Что я разработал",
    question: "Может ли небольшая нейросеть улучшить планирование задач внутри автономного ядра?",
    parts: [
      ["Загрузка x86 и диагностика", "Я написал точку входа на ассемблере и автономное ядро на C, включил поддержку x87 при загрузке и добавил вывод через VGA и последовательный порт."],
      ["Нейросетевой планировщик на C", "Сеть 5–8–1 оценивает готовые задачи по ожиданию, оставшемуся времени ЦП, приоритету, типу ввода-вывода и числу уступок процессора. Вычисления выполняются в ядре без libc и выделения памяти в куче."],
      ["Резервный циклический алгоритм", "Если лучшая оценка ниже 0,65, на этом такте используется циклический алгоритм. Ядро также запускает его отдельно для сравнения."],
    ],
  },
} satisfies Record<Locale, {
  benchmark: string;
  finding: string;
  method: string;
  metrics: [string, string, string];
  baseline: string;
  neural: string;
  ticks: string;
  interpretation: string;
  evidence: string;
  runner: string;
  build: string;
  question: string;
  parts: [string, string][];
}>;

export function NeuroSchedCaseStudy({ locale }: { locale: Locale }) {
  const t = copy[locale];

  return (
    <div className="mt-9 space-y-12 sm:mt-12">
      <section aria-labelledby="neurosched-benchmark" className="rounded-[1.5rem] border border-[#ebebe7] bg-[#f5f5f2] p-5 sm:p-8">
        <h2 id="neurosched-benchmark" className="text-[13px] font-medium text-[#53534e]">{t.benchmark}</h2>
        <p className="mt-2 max-w-3xl text-balance text-[clamp(1.55rem,3.4vw,2.4rem)] font-medium leading-tight tracking-[-0.035em]">
          {t.finding}
        </p>
        <p className="mt-3 max-w-[68ch] text-[14px] leading-relaxed text-[#53534e]">{t.method}</p>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {results.map(({ baseline, neural, places }, index) => {
            const format = new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places });
            return (
              <section key={t.metrics[index]} className="rounded-2xl border border-[#ebebe7] bg-white p-4 sm:p-5">
                <h3 className="text-[14px] font-medium">{t.metrics[index]}</h3>
                <dl className="mt-3 grid grid-cols-2 gap-3">
                  {[[t.baseline, baseline], [t.neural, neural]].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[12px] text-[#53534e]">{label}</dt>
                      <dd className="mt-1 font-mono text-lg tabular-nums sm:text-xl">
                        {format.format(Number(value))} <span className="font-sans text-[11px] text-[#53534e]">{t.ticks}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          })}
        </div>

        <p className="mt-5 max-w-[74ch] text-[14px] leading-relaxed text-[#53534e]">{t.interpretation}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <a className="inline-flex items-center gap-1 text-[13px] font-medium underline underline-offset-4" href={`${source}/README.md#performance-benchmarks`}>
            {t.evidence} <ArrowUpRight aria-hidden="true" size={14} />
          </a>
          <a className="inline-flex items-center gap-1 text-[13px] font-medium underline underline-offset-4" href={`${source}/scripts/boot-test.sh`}>
            {t.runner} <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </div>
      </section>

      <section aria-labelledby="neurosched-build">
        <h2 id="neurosched-build" className="text-2xl font-medium tracking-tight">{t.build}</h2>
        <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-[#53534e]">{t.question}</p>
        <ul className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-3">
          {t.parts.map(([title, description]) => (
            <li key={title} className="border-t border-[#ebebe7] pt-4">
              <h3 className="text-[15px] font-medium">{title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#53534e]">{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
