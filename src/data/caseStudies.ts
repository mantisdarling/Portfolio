import { PROJECTS } from "./portfolio";
import type { Locale } from "./locales";

type Translation = [string, string, string, string, string, string, string];
const translations: Record<string, Record<"hi" | "ru", Translation>> = {
  neurosched: {
    hi: [
      "ऑपरेटिंग सिस्टम",
      "निर्माता और सिस्टम डेवलपर",
      "न्यूरल शेड्यूलर वाला 32-बिट x86 कर्नेल",
      "अलग-अलग अवधि के कार्यों के बीच प्रतीक्षा घटाना और कर्नेल का खर्च कम रखना।",
      "असेंबली से बूट के बाद C में लिखा नेटवर्क पाँच संकेतों से स्कोर देता है। कम भरोसे पर राउंड रॉबिन काम करता है।",
      "QEMU में औसत प्रतीक्षा और कुल समय की तुलना करें।",
      "पूरे कार्यभार की अवधि समान रहते हुए भी औसत प्रतीक्षा बदल सकती है।",
    ],
    ru: [
      "Операционные системы",
      "Автор и системный разработчик",
      "Ядро x86 с нейронным планировщиком",
      "Как сократить ожидание задач разной длины при малых накладных расходах?",
      "После загрузки на ассемблере сеть на C оценивает пять признаков. При низкой уверенности включается циклический алгоритм.",
      "Сравните время ожидания и длительность работы в QEMU.",
      "Среднее ожидание может сократиться даже при неизменном времени выполнения всей нагрузки.",
    ],
  },
  "idiot-box": {
    hi: [
      "डेवलपर उपकरण",
      "मुख्य योगदानकर्ता",
      "Android और Linux एमुलेटर वाला डेस्कटॉप IDE",
      "कोड, टर्मिनल और परीक्षण के लिए बार-बार विंडो बदलनी पड़ती है।",
      "Electron और React में CodeMirror, Git, ब्राउज़र और एमुलेटर एक साथ चलते हैं।",
      "एडिटर और परीक्षण पैनल साथ देखें।",
      "एक विंडो में कई उपकरण रखने पर सक्रिय पैनल और कीबोर्ड फ़ोकस साफ़ दिखना चाहिए।",
    ],
    ru: [
      "Инструменты разработки",
      "Ключевой участник",
      "Настольная IDE с эмуляторами Android и Linux",
      "Приходится переключаться между кодом, терминалом и тестовой средой.",
      "Electron и React объединяют CodeMirror, Git, браузер и эмуляторы.",
      "Посмотрите, как редактор соседствует с панелями тестирования.",
      "При нескольких панелях важно явно показывать, какая получает ввод с клавиатуры.",
    ],
  },
  "techfest-iitb-parallax": {
    hi: [
      "रचनात्मक विकास",
      "निर्माता और फ्रंटएंड डेवलपर",
      "मंगा शैली में श्वेत-श्याम WebGL दृश्य",
      "ग्रेडिएंट के बिना गहराई दिखानी थी।",
      "TypeScript और WebGL में अलग गति वाली परतें, बिंदु और रेखाएँ गहराई दिखाती हैं।",
      "स्क्रॉल कर पास और दूर की परतों को देखें।",
      "चाल और बनावट के अंतर से रंग के बिना भी दूरी का एहसास होता है।",
    ],
    ru: [
      "Визуальные системы",
      "Автор и фронтенд-разработчик",
      "Монохромная сцена WebGL в стиле манги",
      "Передать глубину без градиентов.",
      "В TypeScript и WebGL силуэты, штриховка и растры движутся с разной скоростью.",
      "Прокрутите сцену и сравните планы.",
      "Разная скорость и плотность штрихов передают расстояние без цвета.",
    ],
  },
  "her-story": {
    hi: [
      "इंटरैक्टिव कथा",
      "योगदानकर्ता",
      "सुरागों पर आधारित ब्राउज़र गेम",
      "खिलाड़ी को तय क्रम के बिना कहानी समझनी है।",
      "JavaScript में डेस्कटॉप जैसा इंटरफ़ेस सुरागों को जाँचने और जोड़ने देता है।",
      "दो सुरागों का संबंध खोजें।",
      "पुराने सुराग दोबारा खोलने से खिलाड़ी अपने अनुमान जाँच सकता है।",
    ],
    ru: [
      "Интерактивная история",
      "Участник",
      "Браузерная игра о поиске улик",
      "Игрок должен разобраться в истории без заданного порядка действий.",
      "Интерфейс на JavaScript напоминает рабочий стол и позволяет сопоставлять улики.",
      "Проследите связь двух улик.",
      "Возможность вернуться к материалам помогает проверить догадку.",
    ],
  },
  wonderbroadcast: {
    hi: [
      "लाइव वीडियो",
      "मुख्य योगदानकर्ता",
      "ब्राउज़र में लाइव प्रसारण स्टूडियो",
      "डेस्कटॉप सॉफ़्टवेयर स्थापित किए बिना प्रसारण तैयार करना।",
      "React और Vite का इंटरफ़ेस दृश्य और ध्वनि सँभालता है। FFmpeg और RTMP प्रसारण करते हैं।",
      "दृश्य बदलें और मिक्सर देखें।",
      "प्रसारण से पहले स्रोत, दृश्य और ध्वनि को अलग-अलग जाँचना आसान होना चाहिए।",
    ],
    ru: [
      "Трансляции",
      "Ключевой участник",
      "Студия прямого эфира в браузере",
      "Подготовить эфир без установки настольной студии.",
      "Интерфейс React и Vite управляет сценами и звуком. FFmpeg и RTMP обслуживают поток.",
      "Смените сцену и проверьте микшер.",
      "Раздельное управление источниками, сценами и звуком упрощает проверку перед эфиром.",
    ],
  },
};
const takeaways: Record<string, string> = {
  neurosched:
    "The reported run finished in 64 ticks under both policies. The difference was how long individual tasks waited.",
  "idiot-box":
    "An integrated IDE saves window switches, but keyboard focus has to remain obvious when the terminal and editor share a workspace.",
  "techfest-iitb-parallax":
    "Watch the foreground move faster than the background. Relative speed and halftone density carry the depth normally supplied by shading.",
  "her-story":
    "Revisiting an earlier clue lets players test a new interpretation without forcing everyone through the same sequence.",
  wonderbroadcast:
    "Keeping sources separate from scenes lets a producer change the composition while monitoring audio independently.",
};

export function caseStudies(locale: Locale) {
  return PROJECTS.map((project) => {
    const entry = translations[project.slug];
    if (!entry || locale === "en")
      return { ...project, takeaway: takeaways[project.slug] };
    const [
      category,
      role,
      subtitle,
      challenge,
      architecture,
      action,
      takeaway,
    ] = entry[locale];
    return {
      ...project,
      category,
      role,
      subtitle,
      challenge,
      architecture,
      summary: architecture,
      highlights: [action],
      takeaway,
    };
  });
}
