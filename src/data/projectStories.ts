import type { Locale } from "./locales";

type StoryCopy = {
  contribution: string;
  outcome: string;
  contributionLink: string;
  outcomeLink: string;
};

type ProjectStory = {
  contributionUrl: string;
  outcomeUrl: string;
  copy: Record<Locale, StoryCopy>;
};

export const projectStories: Partial<Record<string, ProjectStory>> = {
  "idiot-box": {
    contributionUrl: "https://github.com/TheWonderlandStudio/Idiot_Box/pull/89",
    outcomeUrl: "https://github.com/TheWonderlandStudio/Idiot_Box/releases",
    copy: {
      en: {
        contribution: "I worked with the team on the IDE’s project hub. I helped redesign the welcome screen and sidebar around a forest illustration, added bundled wallpapers in a separate change, and documented the hub across light and dark themes and window sizes.",
        outcome: "The team shipped a downloadable desktop IDE for Windows, macOS and Linux. The workspace puts the editor, terminal, browser preview and emulator controls together so developers can move from editing to testing in one window.",
        contributionLink: "Project hub pull request",
        outcomeLink: "Downloadable releases",
      },
      hi: {
        contribution: "मैंने टीम के साथ IDE के प्रोजेक्ट हब पर काम किया। स्वागत स्क्रीन और साइडबार को जंगल के चित्र के साथ नया रूप देने में मदद की, अलग बदलाव में वॉलपेपर जोड़े और अलग-अलग थीम व विंडो आकारों के स्क्रीनशॉट दस्तावेज़ में जोड़े।",
        outcome: "टीम ने Windows, macOS और Linux के लिए डाउनलोड करने योग्य IDE जारी किया। एक ही विंडो में एडिटर, टर्मिनल, ब्राउज़र प्रीव्यू और एमुलेटर कंट्रोल मिलने से डेवलपर कोड लिखने से सीधे परीक्षण पर जा सकते हैं।",
        contributionLink: "प्रोजेक्ट हब का पुल रिक्वेस्ट",
        outcomeLink: "डाउनलोड के लिए रिलीज़",
      },
      ru: {
        contribution: "Я работал с командой над центром проектов IDE. Помог переработать экран приветствия и боковую панель с лесной иллюстрацией, отдельно добавил встроенные обои и задокументировал интерфейс в разных темах и размерах окна.",
        outcome: "Команда выпустила настольную IDE для Windows, macOS и Linux. Редактор, терминал, предпросмотр в браузере и управление эмуляторами собраны в одном окне, чтобы было проще переходить от кода к тестированию.",
        contributionLink: "Пул-реквест по центру проектов",
        outcomeLink: "Релизы для скачивания",
      },
    },
  },
  "techfest-iitb-parallax": {
    contributionUrl: "https://github.com/mantisdarling/Techfest-IITB-Parallax",
    outcomeUrl: "https://techfest.mantisdarling.workers.dev/",
    copy: {
      en: {
        contribution: "I created a manga-inspired WebGL experience around IIT Bombay’s Techfest. I built the scroll-driven Three.js camera and layered ink silhouettes with halftone textures. I also added a compact phone layout and refined touch controls and reduced-motion behavior.",
        outcome: "Visitors can explore four festival realms in the published experience. The same scene lets them steer a rover by keyboard or touch, switch camera views and watch the drone swarm change formations.",
        contributionLink: "Scene code and controls",
        outcomeLink: "Explore the published experience",
      },
      hi: {
        contribution: "मैंने IIT बॉम्बे के Techfest पर आधारित मंगा शैली का WebGL अनुभव बनाया। Three.js में स्क्रॉल से चलने वाला कैमरा बनाया और काली आकृतियों के साथ हाफ़टोन बनावट लगाई। फ़ोन के लिए छोटा लेआउट, टच कंट्रोल और कम गति की सेटिंग पर भी काम किया।",
        outcome: "प्रकाशित अनुभव में दर्शक उत्सव के चार अलग हिस्से देख सकते हैं। उसी दृश्य में वे कीबोर्ड या टच से रोवर चला सकते हैं, कैमरा बदल सकते हैं और ड्रोन समूह की बनावट बदलते देख सकते हैं।",
        contributionLink: "दृश्य का कोड और कंट्रोल",
        outcomeLink: "प्रकाशित अनुभव देखें",
      },
      ru: {
        contribution: "Я создал сцену WebGL в стиле манги о фестивале Techfest в IIT Bombay. Настроил движение камеры Three.js при прокрутке, сочетал силуэты тушью с растровыми текстурами, добавил компактную версию для телефона и доработал сенсорное управление и режим уменьшенного движения.",
        outcome: "В опубликованной версии можно исследовать четыре зоны фестиваля. Посетители могут управлять ровером с клавиатуры или сенсорного экрана, менять ракурс камеры и наблюдать, как рой дронов перестраивается.",
        contributionLink: "Код сцены и управление",
        outcomeLink: "Открыть опубликованную версию",
      },
    },
  },
  "her-story": {
    contributionUrl: "https://github.com/Iksura-Nomoi/her-story/commit/a8e4438b327b7461fd05c660eafde67395be015d",
    outcomeUrl: "https://github.com/Iksura-Nomoi/her-story#key-game-features",
    copy: {
      en: {
        contribution: "I contributed the initial browser build to the Iksura-Nomoi repository. That commit includes the desktop shell, boot sequence, application registry and save logic that let investigation tools work together inside a simulated operating system.",
        outcome: "The published game gives players ten connected cases to investigate through desktop apps. They can revisit evidence, submit a case with supporting clues and return later with their progress saved locally.",
        contributionLink: "Initial browser build",
        outcomeLink: "Campaign and game features",
      },
      hi: {
        contribution: "मैंने Iksura-Nomoi रिपॉज़िटरी में ब्राउज़र का शुरुआती बिल्ड जोड़ा। उस कमिट में डेस्कटॉप शेल, बूट क्रम, ऐप रजिस्ट्री और सेव करने का कोड शामिल है, जिससे जाँच के उपकरण एक नकली ऑपरेटिंग सिस्टम में साथ काम करते हैं।",
        outcome: "प्रकाशित गेम में खिलाड़ी डेस्कटॉप ऐप से दस जुड़े मामलों की जाँच करते हैं। वे सबूत फिर से देख सकते हैं, सुरागों के साथ रिपोर्ट जमा कर सकते हैं और स्थानीय रूप से सहेजी गई प्रगति से दोबारा शुरू कर सकते हैं।",
        contributionLink: "ब्राउज़र का शुरुआती बिल्ड",
        outcomeLink: "अभियान और गेम की सुविधाएँ",
      },
      ru: {
        contribution: "Я внёс первую браузерную сборку в репозиторий Iksura-Nomoi. В этот коммит вошли оболочка рабочего стола, последовательность загрузки, реестр приложений и сохранение прогресса. Они связывают инструменты расследования внутри симулированной ОС.",
        outcome: "В опубликованной игре десять связанных дел. Игроки изучают улики в настольных приложениях, прикладывают доказательства к отчёту и могут вернуться к расследованию с локально сохранённым прогрессом.",
        contributionLink: "Первая браузерная сборка",
        outcomeLink: "Кампания и возможности игры",
      },
    },
  },
  wonderbroadcast: {
    contributionUrl: "https://github.com/TheWonderlandStudio/wonderBroadcast/commit/b629f323af6ca95cd6674d19ce399acf312a9c92",
    outcomeUrl: "https://github.com/TheWonderlandStudio/wonderBroadcast/blob/683a04385cb0513a4a97910374101c6e680d9a16/README.md#sarvam-year-end-hackathon-integration",
    copy: {
      en: {
        contribution: "I worked with TheWonderlandStudio on the team’s Sarvam Year-End Hackathon entry. I redesigned the landing page, built its WebGL transitions and updated the README with demo and setup instructions. I later improved the page’s accessibility and how it releases animation resources.",
        outcome: "The team shipped a studio demo that reviewers can enter as guests to try scenes, sources and audio mixing. The documented setup adds Sarvam-powered live captions and supports broadcasting through an FFmpeg RTMP relay.",
        contributionLink: "Hackathon landing-page changes",
        outcomeLink: "Hackathon demo and setup",
      },
      hi: {
        contribution: "मैंने TheWonderlandStudio की टीम के साथ Sarvam Year-End Hackathon की प्रस्तुति पर काम किया। मैंने लैंडिंग पेज का डिज़ाइन बदला, WebGL ट्रांज़िशन बनाए और README में डेमो व सेटअप के निर्देश जोड़े। बाद में पेज की सुलभता और ऐनिमेशन के संसाधनों की सफ़ाई भी सुधारी।",
        outcome: "टीम ने स्टूडियो डेमो जारी किया। समीक्षक अतिथि के रूप में दृश्य, स्रोत और ऑडियो मिक्सिंग आज़मा सकते हैं। दस्तावेज़ में Sarvam लाइव कैप्शन और FFmpeg RTMP रिले से प्रसारण का सेटअप भी है।",
        contributionLink: "हैकाथॉन के लैंडिंग पेज में बदलाव",
        outcomeLink: "हैकाथॉन डेमो और सेटअप",
      },
      ru: {
        contribution: "Я участвовал в командном проекте TheWonderlandStudio для Sarvam Year-End Hackathon. Переработал стартовую страницу, реализовал переходы WebGL и обновил README с инструкциями по запуску демо. Позже улучшил доступность страницы и очистку ресурсов анимации.",
        outcome: "Команда опубликовала демо студии с гостевым входом. В нём можно попробовать сцены, источники и звуковой микшер. Документация описывает подключение субтитров Sarvam и трансляции через ретранслятор RTMP на FFmpeg.",
        contributionLink: "Изменения стартовой страницы",
        outcomeLink: "Демо хакатона и настройка",
      },
    },
  },
};
