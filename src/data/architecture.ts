// Technical source and benchmark table: github.com/mantisdarling/NeuroSched#performance-benchmarks
export type Text = [string, string, string];
export type Stage = { name: string; text: Text };
export const NEUROSCHED_NODES: Stage[] = [
  {
    name: "01 / Multiboot2",
    text: [
      "The bootloader passes control to the x86 kernel.",
      "बूटलोडर नियंत्रण x86 कर्नेल को देता है।",
      "Загрузчик передаёт управление ядру x86.",
    ],
  },
  {
    name: "02 / x87",
    text: [
      "Assembly sets up the stack and enables floating-point math.",
      "असेंबली स्टैक और फ़्लोटिंग पॉइंट गणना तैयार करती है।",
      "Код на ассемблере настраивает стек и вычисления с плавающей точкой.",
    ],
  },
  {
    name: "03 / C",
    text: [
      "The kernel prepares runnable tasks for scheduling.",
      "कर्नेल चलने योग्य कार्य तैयार करता है।",
      "Ядро готовит задачи к планированию.",
    ],
  },
  {
    name: "04 / 5 inputs",
    text: [
      "Each task supplies wait time, remaining work, priority, I/O dependence and yield count.",
      "हर कार्य के लिए प्रतीक्षा, बचा काम, प्राथमिकता, I/O निर्भरता और नियंत्रण छोड़ने की संख्या देखी जाती है।",
      "Для каждой задачи учитываются ожидание, остаток работы, приоритет, зависимость от ввода-вывода и число уступок процессора.",
    ],
  },
  {
    name: "05 / MLP",
    text: [
      "A neural network in freestanding C scores the candidates.",
      "सी में बना न्यूरल नेटवर्क हर कार्य का स्कोर तय करता है।",
      "Нейронная сеть на C оценивает задачи.",
    ],
  },
  {
    name: "06 / Round-robin",
    text: [
      "If every score falls below 0.65, the kernel uses round-robin for that tick.",
      "सभी स्कोर 0.65 से कम होने पर उस टिक में राउंड रॉबिन चलता है।",
      "Если все оценки ниже 0,65, на этом такте используется циклический алгоритм.",
    ],
  },
];
export const HETDEX_NODES: Stage[] = [
  {
    name: "HETDEX",
    text: [
      "As an affiliated researcher at UT Austin, I collaborate on HETDEX, a survey that uses spectra to map distant galaxies.",
      "UT ऑस्टिन में संबद्ध शोधकर्ता के रूप में मैं HETDEX से जुड़ा हूँ। यह सर्वेक्षण स्पेक्ट्रा से दूर की आकाशगंगाओं का मानचित्र बनाता है।",
      "В UT Austin я сотрудничаю с HETDEX. Обзор использует спектры для картирования далёких галактик.",
    ],
  },
  {
    name: "VIRUS",
    text: [
      "The Hobby–Eberly Telescope collects spectra across the 350–550 nm band.",
      "हॉबी–एबरली दूरबीन 350–550 नैनोमीटर के स्पेक्ट्रा एकत्र करती है।",
      "Телескоп Хобби — Эберли собирает спектры в диапазоне 350–550 нм.",
    ],
  },
  {
    name: "TACC",
    text: [
      "The Texas Advanced Computing Center provides computing resources for survey processing.",
      "टेक्सस एडवांस्ड कंप्यूटिंग सेंटर सर्वेक्षण के डेटा के लिए संसाधन देता है।",
      "Вычислительный центр TACC предоставляет ресурсы для обработки наблюдений.",
    ],
  },
  {
    name: "Dark Energy Explorers",
    text: [
      "In this citizen science project, volunteers review candidates from the survey.",
      "इस नागरिक विज्ञान परियोजना में स्वयंसेवक सर्वेक्षण के संभावित स्रोतों को देखते हैं।",
      "В этом проекте гражданской науки добровольцы проверяют объекты из обзора.",
    ],
  },
];
export const measurements = [
  {
    label: ["Average wait", "औसत प्रतीक्षा", "Среднее ожидание"],
    rr: 34.4,
    neural: 28.6,
  },
  {
    label: ["Turnaround", "पूरा होने का समय", "Время оборота"],
    rr: 40.8,
    neural: 35,
  },
  {
    label: ["Workload completion", "कुल अवधि", "Вся нагрузка"],
    rr: 64,
    neural: 64,
  },
];
