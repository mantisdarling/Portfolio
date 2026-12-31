export type Locale = "en" | "hi" | "ru";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "hi", "ru"];

export function isSupportedLocale(value: string): value is Locale {
  return value === "en" || value === "hi" || value === "ru";
}

export function localizeHref(href: string, locale: Locale): string {
  if (locale === "en") return href;
  if (!href.startsWith("/")) return href;
  if (href === "/") return `/${locale}`;
  if (
    href === `/${locale}` ||
    href.startsWith(`/${locale}/`)
  ) {
    return href;
  }
  return `/${locale}${href}`;
}

export interface LocaleCopy {
  hero: {
    greeting: string;
    roleLine: string;
    akaPrefix: string;
    darlingIntro: string;
    bio: string;
    contactCta: string;
    seeWork: string;
    featuredEyebrow: string;
    featuredTitle: string;
    stats: {
      years: string;
      roles: string;
      certs: string;
      callsign: string;
    };
  };
  workSection: {
    buddyLine: string;
    pill: string;
    openCaseStudy: string;
    summary: string;
    badge: string;
  };
  statementSection: {
    statement: string;
    essayTitle: string;
    essaySubtitle: string;
  };
  bento: {
    osFromScratch: string;
    empiricalResearch: string;
    kernelNote: string;
    archivePill: string;
    openArchive: string;
  };
  dial: {
    buddyLine: string;
    selectLabel: string;
  };
  orgs: {
    buddyLine: string;
    heading: string;
  };
  notes: {
    buddyLine: string;
    pill: string;
    readArticle: string;
  };
  explore: {
    buddyLine: string;
    pill: string;
    subtitle: string;
    cards: {
      work: { title: string; subtitle: string; desc: string };
      archive: { title: string; subtitle: string; desc: string };
      research: { title: string; subtitle: string; desc: string };
      about: { title: string; subtitle: string; desc: string };
    };
  };
  closing: {
    buddyLine: string;
    lineOne: readonly [string, string];
    lineTwo: readonly [string, string];
    subcopy: string;
    cta: string;
  };
  footer: {
    about: string;
    research: string;
    contact: string;
  };
  dock: {
    prompt: string;
    home: string;
    work: string;
    research: string;
    archive: string;
    about: string;
    contact: string;
  };
  pages: {
    work: {
      pill: string;
      heading: string;
      intro: string;
    };
    research: {
      pill: string;
      heading: string;
      intro: string;
      essayMeta: string;
      essayTitle: string;
      readEssay: string;
    };
    gallery: {
      pill: string;
      heading: string;
      intro: string;
    };
    about: {
      pill: string;
      outroBeforeCallsign: string;
      experienceHeading: string;
      certsHeading: string;
    };
    contact: {
      pill: string;
      heading: string;
      intro: string;
      openForm: string;
    };
    cv: {
      backToAbout: string;
      printPdf: string;
      experienceHeading: string;
      projectsHeading: string;
      educationHeading: string;
      credentialsHeading: string;
    };
    projectDetail: {
      backToWork: string;
      visit: string;
      source: string;
      contribution: string;
      outcome: string;
      continueExploring: string;
      nextSteps: string;
      contactMe: string;
      seeAllProjects: string;
    };
  };
}

export const LOCALE_COPY: Record<Locale, LocaleCopy> = {
  en: {
    hero: {
      greeting: "Hello, I'm Mantis Dave.",
      roleLine: "I research and build systems.",
      akaPrefix: "Also known as",
      darlingIntro:
        "Namaste, I'm Darling, Keeper of Records & Research! A guardian of memory and inquiry alike, I walk with you from page to page, because wisdom deepens only when it is witnessed together!",
      bio: "Data Science major at IIT Madras with a self-directed CS track through OSSU. Affiliated Researcher at UT Austin (HETDEX & TACC), exploring where AI, cybersecurity, privacy, and law meet.",
      contactCta: "Contact",
      seeWork: "See the work",
      featuredEyebrow: "Featured writing · Jul 2026",
      featuredTitle: "Ethical Implications & Human Agency in the Age of AI",
      stats: {
        years: "Years administering systems",
        roles: "Active research & roles",
        certs: "Licenses & certifications",
        callsign: "MultiGP FPV callsign",
      },
    },
    workSection: {
      buddyLine: "NeuroSched, Idiot Box, wonderBroadcast. He sleeps... theoretically.",
      pill: "Research & building",
      openCaseStudy: "Open case study",
      summary:
        "From a freestanding 32-bit x86 neural kernel and Electron desktop IDEs to 3D WebGL worlds and browser-based broadcast studios. Most of what I build lives out in the open as a working notebook.",
      badge: "Replicathon Star Performer · IIT Madras · NASA & Rubin Citizen Scientist",
    },
    statementSection: {
      statement:
        "Long term, I'm working toward building a proprietary operating system where AI, security, and human agency stay under the hood and in your hands.",
      essayTitle: "Ethical Implications and Human Agency in AI",
      essaySubtitle: "Published on LinkedIn Pulse · Read essay ↗",
    },
    bento: {
      osFromScratch: "OS from scratch",
      empiricalResearch: "Empirical Research",
      kernelNote: "Embedded MLP scheduler inside 32-bit x86 kernel",
      archivePill: "All projects, credentials & public-domain artifacts",
      openArchive: "Open archive →",
    },
    dial: {
      buddyLine:
        "Keep scrolling and watch it spin! I'll shout the names. Professionally.",
      selectLabel: "Select research & work",
    },
    orgs: {
      buddyLine:
        "Thirty organizations & technologies. He'd like you to know he's very humble about it.",
      heading: "Everyone & everywhere I've contributed",
    },
    notes: {
      buddyLine: "NASA Dragonfly, UNICEF, New Zealand CSW. Busy guy.",
      pill: "Recognition & notes",
      readArticle: "Read article",
    },
    explore: {
      buddyLine: "Pick a card, any card. Portability is my one skill.",
      pill: "Explore",
      subtitle:
        "Everything from empirical research to security disclosures, open-source builds, and FPV racing.",
      cards: {
        work: {
          title: "Work",
          subtitle: "5 systems · 30 affiliations",
          desc: "Case studies across NeuroSched, Idiot Box, Techfest IITB Parallax, her-story, and wonderBroadcast.",
        },
        archive: {
          title: "Archive",
          subtitle: "Mission passes & credentials",
          desc: "Visual archive of NASA Dragonfly, UNICEF UNGDS MUN 2026, Delegate of New Zealand CSW, and research artifacts.",
        },
        research: {
          title: "Research",
          subtitle: "AI, security & policy",
          desc: "Empirical research, published writing on human agency in AI, and ongoing explorations toward a proprietary OS.",
        },
        about: {
          title: "About",
          subtitle: "Education, awards & FPV",
          desc: "IIT Madras Data Science, OSSU CS track, Replicathon Star Performer, certifications, and MultiGP drone racing.",
        },
      },
    },
    closing: {
      buddyLine: "Let's talk. The form is rate-limited and very polite.",
      lineOne: ["Let's", "build"],
      lineTwo: ["something", "real."],
      subcopy:
        "If you care about open source, empirical research, AI security, or fundamental computational problems. Send a message.",
      cta: "Contact",
    },
    footer: {
      about: "About",
      research: "Research",
      contact: "Contact",
    },
    dock: {
      prompt: "Right then. Where to next?",
      home: "Home",
      work: "Work",
      research: "Research",
      archive: "Archive",
      about: "About",
      contact: "Contact",
    },
    pages: {
      work: {
        pill: "Selected Work",
        heading: "Research, ventures & systems built in the open.",
        intro:
          "Five core systems built in the open: NeuroSched, Idiot Box, Techfest IITB Parallax, her-story, and wonderBroadcast.",
      },
      research: {
        pill: "Research & Policy",
        heading: "Empirical research where AI, security, and policy collide.",
        intro:
          "Affiliated with UT Austin's TACC supercomputing facility (HETDEX & NASA Dark Energy Explorers), NSF and DOE Vera C. Rubin Observatory, and responsible vulnerability research under the U.S. DoD VDP.",
        essayMeta: "Featured Essay · LinkedIn Pulse · Jul 17, 2026",
        essayTitle:
          "Ethical Implications and Human Agency in the Age of Artificial Intelligence",
        readEssay: "Read essay",
      },
      gallery: {
        pill: "Archive",
        heading: "Mission passes, MUN credentials & visual artifacts.",
        intro:
          "Collected artifacts across space exploration, policy debates, empirical research, and systems engineering.",
      },
      about: {
        pill: "About",
        outroBeforeCallsign:
          "Long term, I'm working toward building a proprietary operating system. Outside of code and research, I fly FPV drones in the MultiGP Drone Racing League under callsign",
        experienceHeading: "Experience highlights",
        certsHeading: "Licenses & certifications",
      },
      contact: {
        pill: "Contact",
        heading: "Let's connect.",
        intro:
          "Open to conversations on open source, empirical research, AI security, or fundamental computational problems. Messages run through a Zod-validated, rate-limited, idempotent intake queue.",
        openForm: "Open inquiry form",
      },
      cv: {
        backToAbout: "Back to About",
        printPdf: "Save / Print PDF",
        experienceHeading: "Experience & Research",
        projectsHeading: "Selected Systems Projects",
        educationHeading: "Education",
        credentialsHeading: "Selected Credentials",
      },
      projectDetail: {
        backToWork: "Back to work",
        visit: "Visit",
        source: "Source",
        contribution: "My contribution",
        outcome: "What it achieved",
        continueExploring: "Continue exploring",
        nextSteps: "Next steps",
        contactMe: "Contact me",
        seeAllProjects: "See all projects",
      },
    },
  },
  hi: {
    hero: {
      greeting: "नमस्ते, मैं Mantis Dave हूँ।",
      roleLine: "मैं शोध करता हूँ और सिस्टम बनाता हूँ।",
      akaPrefix: "उपनाम:",
      darlingIntro:
        "नमस्ते, मैं Darling हूँ, अभिलेखों और शोध का रक्षक! स्मृति और जिज्ञासा का प्रहरी, मैं हर पृष्ठ पर आपके साथ चलता हूँ, क्योंकि ज्ञान तभी गहराता है जब उसे साथ मिलकर देखा जाए!",
      bio: "IIT Madras में Data Science का छात्र और OSSU के माध्यम से कंप्यूटर विज्ञान का स्व-निर्देशित अध्ययन। UT Austin (HETDEX और TACC) में संबद्ध शोधकर्ता — जहाँ AI, साइबर सुरक्षा, गोपनीयता और नीति मिलते हैं।",
      contactCta: "संपर्क करें",
      seeWork: "कार्य देखें",
      featuredEyebrow: "विशेष लेख · जुलाई 2026",
      featuredTitle: "AI के युग में नैतिक प्रभाव और मानवीय स्वायत्तता",
      stats: {
        years: "सिस्टम प्रशासन का अनुभव",
        roles: "सक्रिय शोध और भूमिकाएँ",
        certs: "लाइसेंस और प्रमाणपत्र",
        callsign: "MultiGP FPV कॉलसाइन",
      },
    },
    workSection: {
      buddyLine: "NeuroSched, Idiot Box, wonderBroadcast। यह शायद ही कभी सोता है।",
      pill: "शोध और निर्माण",
      openCaseStudy: "केस स्टडी खोलें",
      summary:
        "एक स्वतंत्र 32-बिट x86 न्यूरल कर्नेल और Electron डेस्कटॉप IDE से लेकर 3D WebGL दुनिया और ब्राउज़र-आधारित ब्रॉडकास्ट स्टूडियो तक। मेरा अधिकांश कार्य खुले में एक जीवंत नोटबुक के रूप में उपलब्ध है।",
      badge: "Replicathon Star Performer · IIT Madras · NASA और Rubin नागरिक वैज्ञानिक",
    },
    statementSection: {
      statement:
        "दीर्घकाल में, मैं एक स्वदेशी ऑपरेटिंग सिस्टम बनाने की दिशा में कार्यरत हूँ जहाँ AI, सुरक्षा और मानवीय नियंत्रण पूरी तरह आपके हाथों में रहें।",
      essayTitle: "AI में नैतिक प्रभाव और मानवीय स्वायत्तता",
      essaySubtitle: "LinkedIn Pulse पर प्रकाशित · लेख पढ़ें ↗",
    },
    bento: {
      osFromScratch: "शून्य से OS निर्माण",
      empiricalResearch: "अनुभवात्मक शोध",
      kernelNote: "32-बिट x86 कर्नेल के भीतर एम्बेडेड MLP शेड्यूलर",
      archivePill: "सभी प्रोजेक्ट्स, प्रमाणपत्र और पब्लिक-डोमेन अभिलेख",
      openArchive: "संग्रह खोलें →",
    },
    dial: {
      buddyLine:
        "स्क्रॉल करते रहें और इसे घूमते देखें! मैं हर नाम गर्व से पुकारूँगा।",
      selectLabel: "प्रमुख शोध और कार्य",
    },
    orgs: {
      buddyLine:
        "तीस संस्थान और तकनीकें। वह चाहता है कि आप जानें वह इस पर बेहद विनम्र है।",
      heading: "वे सभी संस्थान जहाँ मैंने योगदान दिया है",
    },
    notes: {
      buddyLine: "NASA Dragonfly, UNICEF, न्यूज़ीलैंड CSW। व्यस्त व्यक्ति हैं।",
      pill: "सम्मान और टिप्पणियाँ",
      readArticle: "लेख पढ़ें",
    },
    explore: {
      buddyLine: "कोई भी कार्ड चुनें। पोर्टेबिलिटी मेरी सबसे बड़ी खूबी है।",
      pill: "अन्वेषण करें",
      subtitle:
        "अनुभवात्मक शोध से लेकर सुरक्षा खुलासे, ओपन-सोर्स प्रोजेक्ट्स और FPV ड्रोन रेसिंग तक सब कुछ।",
      cards: {
        work: {
          title: "कार्य",
          subtitle: "5 सिस्टम · 30 संस्थान",
          desc: "NeuroSched, Idiot Box, Techfest IITB Parallax, her-story और wonderBroadcast की केस स्टडी।",
        },
        archive: {
          title: "संग्रह",
          subtitle: "मिशन पास और प्रमाणपत्र",
          desc: "NASA Dragonfly, UNICEF UNGDS MUN 2026, न्यूज़ीलैंड CSW और शोध अभिलेखों का संग्रह।",
        },
        research: {
          title: "शोध",
          subtitle: "AI, सुरक्षा और नीति",
          desc: "अनुभवात्मक शोध, AI नैतिकता पर लेखन और स्वदेशी ऑपरेटिंग सिस्टम की ओर निरंतर कार्य।",
        },
        about: {
          title: "परिचय",
          subtitle: "शिक्षा, सम्मान और FPV",
          desc: "IIT Madras Data Science, OSSU CS ट्रैक, Replicathon सम्मान और MultiGP ड्रोन रेसिंग।",
        },
      },
    },
    closing: {
      buddyLine: "आइए बात करें। फ़ॉर्म रेट-लिमिटेड है और बहुत विनम्र है।",
      lineOne: ["आइए", "कुछ"],
      lineTwo: ["वास्तविक", "बनाएँ।"],
      subcopy:
        "यदि आप ओपन सोर्स, अनुभवात्मक शोध, AI सुरक्षा या मूलभूत संगणना समस्याओं में रुचि रखते हैं, तो संदेश भेजें।",
      cta: "संपर्क करें",
    },
    footer: {
      about: "परिचय",
      research: "शोध",
      contact: "संपर्क",
    },
    dock: {
      prompt: "तो बताइए, आगे कहाँ चलें?",
      home: "मुख्य पृष्ठ",
      work: "कार्य",
      research: "शोध",
      archive: "संग्रह",
      about: "परिचय",
      contact: "संपर्क",
    },
    pages: {
      work: {
        pill: "चयनित कार्य",
        heading: "खुले में निर्मित शोध, उपक्रम और सिस्टम।",
        intro:
          "पाँच प्रमुख ओपन-सोर्स सिस्टम: NeuroSched, Idiot Box, Techfest IITB Parallax, her-story और wonderBroadcast।",
      },
      research: {
        pill: "शोध और नीति",
        heading: "अनुभवात्मक शोध जहाँ AI, सुरक्षा और नीति टकराते हैं।",
        intro:
          "UT Austin के TACC सुपरकंप्यूटिंग केंद्र (HETDEX और NASA Dark Energy Explorers), NSF/DOE Vera C. Rubin Observatory और U.S. DoD VDP के अंतर्गत सुरक्षा शोध से संबद्ध।",
        essayMeta: "विशेष निबंध · LinkedIn Pulse · 17 जुलाई 2026",
        essayTitle:
          "कृत्रिम बुद्धिमत्ता के युग में नैतिक प्रभाव और मानवीय स्वायत्तता",
        readEssay: "लेख पढ़ें",
      },
      gallery: {
        pill: "संग्रह",
        heading: "मिशन पास, MUN प्रमाणपत्र और दृश्य अभिलेख।",
        intro:
          "अंतरिक्ष अन्वेषण, नीति विमर्श, अनुभवात्मक शोध और सिस्टम इंजीनियरिंग से जुड़े संकलित अभिलेख।",
      },
      about: {
        pill: "परिचय",
        outroBeforeCallsign:
          "दीर्घकाल में मैं एक स्वदेशी ऑपरेटिंग सिस्टम बनाने की दिशा में कार्यरत हूँ। कोड और शोध के अलावा, मैं MultiGP ड्रोन रेसिंग लीग में FPV ड्रोन उड़ाता हूँ, कॉलसाइन",
        experienceHeading: "प्रमुख अनुभव",
        certsHeading: "लाइसेंस और प्रमाणपत्र",
      },
      contact: {
        pill: "संपर्क",
        heading: "आइए जुड़ें।",
        intro:
          "ओपन सोर्स, अनुभवात्मक शोध, AI सुरक्षा या मूलभूत संगणना समस्याओं पर संवाद के लिए खुला हूँ। संदेश Zod-सत्यापित, रेट-लिमिटेड और इडेम्पोटेंट कतार से होकर जाते हैं।",
        openForm: "संदेश फ़ॉर्म खोलें",
      },
      cv: {
        backToAbout: "परिचय पर लौटें",
        printPdf: "PDF सहेजें / प्रिंट करें",
        experienceHeading: "अनुभव और शोध",
        projectsHeading: "चयनित सिस्टम प्रोजेक्ट्स",
        educationHeading: "शिक्षा",
        credentialsHeading: "चयनित प्रमाणपत्र",
      },
      projectDetail: {
        backToWork: "कार्य पर लौटें",
        visit: "वेबसाइट देखें",
        source: "सोर्स कोड",
        contribution: "मेरा योगदान",
        outcome: "प्रोजेक्ट का परिणाम",
        continueExploring: "अन्य प्रोजेक्ट्स देखें",
        nextSteps: "अगले कदम",
        contactMe: "मुझसे संपर्क करें",
        seeAllProjects: "सभी प्रोजेक्ट देखें",
      },
    },
  },
  ru: {
    hero: {
      greeting: "Привет, я Mantis Dave.",
      roleLine: "Я исследую и создаю системы.",
      akaPrefix: "Также известен как",
      darlingIntro:
        "Намасте, я Darling, хранитель записей и исследований! Страж памяти и познания, я сопровождаю вас со страницы на страницу, ведь мудрость углубляется лишь тогда, когда её разделяют вместе!",
      bio: "Студент Data Science в IIT Madras с самостоятельным курсом CS по программе OSSU. Аффилированный исследователь в UT Austin (HETDEX и TACC) на стыке ИИ, кибербезопасности, приватности и права.",
      contactCta: "Связаться",
      seeWork: "Смотреть проекты",
      featuredEyebrow: "Избранная статья · Июль 2026",
      featuredTitle: "Этические последствия и субъектность человека в эпоху ИИ",
      stats: {
        years: "Лет администрирования систем",
        roles: "Активные роли и исследования",
        certs: "Лицензии и сертификаты",
        callsign: "Позывной MultiGP FPV",
      },
    },
    workSection: {
      buddyLine: "NeuroSched, Idiot Box, wonderBroadcast. Он спит... теоретически.",
      pill: "Исследования и разработка",
      openCaseStudy: "Открыть кейс",
      summary:
        "От автономного 32-битного x86-ядра с нейросетевым планировщиком и десктопной IDE на Electron до 3D WebGL-миров и браузерной студии трансляций. Большинство разработок открыто.",
      badge: "Replicathon Star Performer · IIT Madras · Гражданский учёный NASA и Rubin",
    },
    statementSection: {
      statement:
        "В долгосрочной перспективе я работаю над собственной операционной системой, где ИИ, безопасность и контроль человека остаются под капотом и в ваших руках.",
      essayTitle: "Этические последствия и роль человека в эпоху ИИ",
      essaySubtitle: "Опубликовано на LinkedIn Pulse · Читать эссе ↗",
    },
    bento: {
      osFromScratch: "ОС с нуля",
      empiricalResearch: "Эмпирические исследования",
      kernelNote: "Встроенный MLP-планировщик внутри 32-битного ядра x86",
      archivePill: "Все проекты, сертификаты и открытые артефакты",
      openArchive: "Открыть архив →",
    },
    dial: {
      buddyLine:
        "Листайте дальше и смотрите, как он вращается! Я объявлю каждое имя.",
      selectLabel: "Избранные исследования и проекты",
    },
    orgs: {
      buddyLine:
        "Тридцать организаций и технологий. Он просил передать, что очень скромен.",
      heading: "Организации, с которыми я работал",
    },
    notes: {
      buddyLine: "NASA Dragonfly, UNICEF, CSW Новой Зеландии. Занятой человек.",
      pill: "Признание и заметки",
      readArticle: "Читать статью",
    },
    explore: {
      buddyLine: "Выбирайте любую карточку. Портативность — мой главный талант.",
      pill: "Обзор",
      subtitle:
        "Всё: от эмпирических исследований и отчётов по безопасности до open-source и FPV-гонок.",
      cards: {
        work: {
          title: "Проекты",
          subtitle: "5 систем · 30 организаций",
          desc: "Кейсы по NeuroSched, Idiot Box, Techfest IITB Parallax, her-story и wonderBroadcast.",
        },
        archive: {
          title: "Архив",
          subtitle: "Пропуска миссий и награды",
          desc: "Артефакты NASA Dragonfly, UNICEF UNGDS MUN 2026, делегата Новой Зеландии CSW и др.",
        },
        research: {
          title: "Исследования",
          subtitle: "ИИ, безопасность и политика",
          desc: "Эмпирические исследования, эссе об этике ИИ и разработка собственной ОС.",
        },
        about: {
          title: "Обо мне",
          subtitle: "Образование, награды и FPV",
          desc: "IIT Madras Data Science, OSSU CS, Replicathon Star Performer, сертификаты и MultiGP FPV.",
        },
      },
    },
    closing: {
      buddyLine: "Давайте пообщаемся. Форма с лимитом запросов и очень вежлива.",
      lineOne: ["Создадим", "что-то"],
      lineTwo: ["по-настоящему", "реальное."],
      subcopy:
        "Если вам близки open source, эмпирические исследования, безопасность ИИ или фундаментальные задачи — напишите.",
      cta: "Связаться",
    },
    footer: {
      about: "Обо мне",
      research: "Исследования",
      contact: "Контакты",
    },
    dock: {
      prompt: "Итак, куда направимся дальше?",
      home: "Главная",
      work: "Проекты",
      research: "Исследования",
      archive: "Архив",
      about: "Обо мне",
      contact: "Контакты",
    },
    pages: {
      work: {
        pill: "Избранные проекты",
        heading: "Исследования, инициативы и открытые системы.",
        intro:
          "Пять ключевых систем в открытом доступе: NeuroSched, Idiot Box, Techfest IITB Parallax, her-story и wonderBroadcast.",
      },
      research: {
        pill: "Исследования и политика",
        heading: "Эмпирические исследования на стыке ИИ, безопасности и права.",
        intro:
          "Аффилирован с суперкомпьютерным центром TACC в UT Austin (HETDEX и NASA Dark Energy Explorers), обсерваторией Vera C. Rubin (NSF/DOE) и программой U.S. DoD VDP.",
        essayMeta: "Избранное эссе · LinkedIn Pulse · 17 июля 2026",
        essayTitle:
          "Этические последствия и субъектность человека в эпоху искусственного интеллекта",
        readEssay: "Читать эссе",
      },
      gallery: {
        pill: "Архив",
        heading: "Пропуска миссий, мандаты MUN и визуальные артефакты.",
        intro:
          "Собранные материалы из космических проектов, политических дебатов, исследований и системной инженерии.",
      },
      about: {
        pill: "Обо мне",
        outroBeforeCallsign:
          "В долгосрочной перспективе я работаю над собственной операционной системой. Вне кода и исследований я летаю на FPV-дронах в лиге MultiGP под позывным",
        experienceHeading: "Ключевой опыт",
        certsHeading: "Лицензии и сертификаты",
      },
      contact: {
        pill: "Контакты",
        heading: "Давайте свяжемся.",
        intro:
          "Открыт к диалогу об open source, эмпирических исследованиях, безопасности ИИ и фундаментальных задачах. Запросы проходят через очередь с валидацией Zod, rate limiting и идемпотентностью.",
        openForm: "Открыть форму",
      },
      cv: {
        backToAbout: "Назад к Обо мне",
        printPdf: "Сохранить / Печать PDF",
        experienceHeading: "Опыт и исследования",
        projectsHeading: "Избранные системные проекты",
        educationHeading: "Образование",
        credentialsHeading: "Избранные сертификаты",
      },
      projectDetail: {
        backToWork: "Назад к проектам",
        visit: "Открыть",
        source: "Исходный код",
        contribution: "Мой вклад",
        outcome: "Результат проекта",
        continueExploring: "Смотреть дальше",
        nextSteps: "Следующие шаги",
        contactMe: "Связаться со мной",
        seeAllProjects: "Все проекты",
      },
    },
  },
};
