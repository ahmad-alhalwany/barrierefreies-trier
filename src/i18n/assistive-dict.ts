import type { Locale } from "./types";

export interface AacPhrase {
  id: string;
  germanText: string;
  translation: string;
  urgent?: boolean;
}

export interface AssistiveCopy {
  hubTitle: string;
  hubSubtitle: string;
  tabVision: string;
  tabHearing: string;
  tabSpeech: string;
  hearing: {
    title: string;
    subtitle: string;
    startListening: string;
    stopListening: string;
    listeningNow: string;
    simulateDemo: string;
    clear: string;
    largeCaptions: string;
    unsupported: string;
    placeholder: string;
    listenLangLabel: string;
    demoTranscript: string;
  };
  speech: {
    title: string;
    subtitle: string;
    quickPhrasesTitle: string;
    customTitle: string;
    customPlaceholder: string;
    speakGerman: string;
    stopSpeaking: string;
    showBigCard: string;
    closeBigCard: string;
    bigCardHint: string;
    phrases: AacPhrase[];
  };
}

export const ASSISTIVE_COPY: Record<Locale, AssistiveCopy> = {
  de: {
    hubTitle: "Hilfe-Zentrum: Sehen, Hören & Sprechen",
    hubSubtitle:
      "Barrierefreie Werkzeuge für blinde, gehörlose, schwerhörige und sprachbehinderte Menschen im Alltag in Trier.",
    tabVision: "Sehen (KI-Sehhilfe)",
    tabHearing: "Hören (Live-Untertitel)",
    tabSpeech: "Sprechen (Kommunikation)",
    hearing: {
      title: "Live-Untertitel für Gehörlose & Schwerhörige",
      subtitle:
        "Wandelt gesprochene Sprache (z. B. im Rathaus, beim Arzt oder am Bahnhof) in Echtzeit in großen, kontrastreichen Text um.",
      startListening: "Mikrofon starten (Live-Text)",
      stopListening: "Aufnahme stoppen",
      listeningNow: "Hört zu... Bitte deutlich sprechen",
      simulateDemo: "Beispiel-Gespräch (Rathaus) testen",
      clear: "Text löschen",
      largeCaptions: "Sehr große Schrift",
      unsupported:
        "Live-Spracherkennung wird in diesem Browser nicht direkt unterstützt. Bitte nutzen Sie Chrome oder Edge – oder testen Sie das Beispiel unten.",
      placeholder:
        "Hier erscheint das gesprochene Wort in Echtzeit als großer Untertitel...",
      listenLangLabel: "Erkennungssprache",
      demoTranscript:
        "Guten Tag! Willkommen im Bürgeramt Trier. Bitte nehmen Sie im Wartebereich links Platz. Der barrierefreie Aufzug bringt Sie direkt in den zweiten Stock zu Zimmer 204.",
    },
    speech: {
      title: "Sprech- & Kommunikationshilfe (AAC)",
      subtitle:
        "Tippen Sie auf eine Karte oder schreiben Sie einen Text: Die App spricht den Satz laut auf Deutsch aus und zeigt ihn als Großanzeige für Ihr Gegenüber.",
      quickPhrasesTitle: "Schnell-Sätze für den Alltag in Trier",
      customTitle: "Eigenen Text vorlesen oder groß anzeigen",
      customPlaceholder: "Nachricht eingeben (z. B. Wo ist Gleis 12?)...",
      speakGerman: "Laut vorlesen",
      stopSpeaking: "Stopp",
      showBigCard: "Als Großbild zeigen",
      closeBigCard: "Schließen",
      bigCardHint: "Zeigen Sie diesen Bildschirm einfach Ihrem Gegenüber",
      phrases: [
        {
          id: "deaf",
          germanText:
            "Ich bin gehörlos / schwerhörig. Bitte schreiben Sie oder sprechen Sie langsam.",
          translation: "Hinweis auf Hörbehinderung",
        },
        {
          id: "speech",
          germanText:
            "Ich habe eine Sprachbehinderung. Bitte lesen Sie den Text auf meinem Bildschirm.",
          translation: "Hinweis auf Sprachbehinderung",
        },
        {
          id: "elevator",
          germanText:
            "Entschuldigung, wo ist der barrierefreie Aufzug oder die Rampe?",
          translation: "Nach Aufzug / Rampe fragen",
        },
        {
          id: "appointment",
          germanText:
            "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
          translation: "Termin bei Behörde melden",
        },
        {
          id: "boarding",
          germanText:
            "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
          translation: "Einstiegshilfe Bus / Bahn",
        },
        {
          id: "emergency",
          germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
          translation: "Dringender Notfall (112)",
          urgent: true,
        },
      ],
    },
  },
  ar: {
    hubTitle: "مركز المساعدة الحسية والتواصل (البصر، السمع، النطق)",
    hubSubtitle:
      "أدوات مساعدة عملية ومجانية للمكفوفين، الصم وضعاف السمع، وذوي صعوبات النطق في حياتهم اليومية بمدينة ترير.",
    tabVision: "البصر (المساعد الذكي)",
    tabHearing: "السمع (الترجمة النصية الحية)",
    tabSpeech: "النطق والتواصل (AAC)",
    hearing: {
      title: "النسخ النصي المباشر للصم وضعاف السمع",
      subtitle:
        "يحوّل كلام الموظف أو الطبيب أو سائق الحافلة إلى نص ضخم وعالي التباين فوراً على الشاشة لتقرأه بسهولة.",
      startListening: "تشغيل الميكروفون (نسخ فوري)",
      stopListening: "إيقاف الاستماع",
      listeningNow: "جارٍ الاستماع... يُرجى التحدث بوضوح",
      simulateDemo: "تجربة محادثة مثال (بلدية ترير)",
      clear: "مسح النص",
      largeCaptions: "خط ضخم جداً",
      unsupported:
        "التعرّف الصوتي المباشر غير مدعوم في هذا المتصفح. يُفضل استخدام Chrome أو Edge، أو يمكنك تجربة المثال أدناه.",
      placeholder: "سيظهر هنا كل ما يُقال مباشرةً كنص كبير وواضح...",
      listenLangLabel: "لغة الاستماع",
      demoTranscript:
        "Guten Tag! Willkommen im Bürgeramt Trier. Bitte nehmen Sie im Wartebereich links Platz. Der barrierefreie Aufzug bringt Sie direkt in den zweiten Stock zu Zimmer 204.",
    },
    speech: {
      title: "مساعد النطق والتواصل السريع (AAC)",
      subtitle:
        "اضغط على أي بطاقة أو اكتب رسالتك: سيقرأ التطبيق الجملة بصوت ألماني واضح ويُظهرها بخط ضخم لتريها للموظف أو الطبيب.",
      quickPhrasesTitle: "جمل جاهزة للمواقف اليومية في ترير (تُنطق بالألمانية)",
      customTitle: "اكتب رسالتك الخاصة للنطق أو العرض المكبّر",
      customPlaceholder: "اكتب هنا (مثلاً: Wo ist der Ausgang?)...",
      speakGerman: "نطق بصوت واضح",
      stopSpeaking: "إيقاف",
      showBigCard: "عرض بشاشة مكبّرة",
      closeBigCard: "إغلاق",
      bigCardHint: "يمكنك توجيه شاشة الهاتف مباشرةً للشخص المقابل ليقرأها",
      phrases: [
        {
          id: "deaf",
          germanText:
            "Ich bin gehörlos / schwerhörig. Bitte schreiben Sie oder sprechen Sie langsam.",
          translation: "أنا أصم / ضعيف السمع. يرجى الكتابة أو التحدث ببطء.",
        },
        {
          id: "speech",
          germanText:
            "Ich habe eine Sprachbehinderung. Bitte lesen Sie den Text auf meinem Bildschirm.",
          translation: "لدي صعوبة في النطق. يرجى قراءة النص على شاشتي.",
        },
        {
          id: "elevator",
          germanText:
            "Entschuldigung, wo ist der barrierefreie Aufzug oder die Rampe?",
          translation: "عفواً، أين يوجد المصعد الميسّر أو المنحدر؟",
        },
        {
          id: "appointment",
          germanText:
            "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
          translation: "مرحباً، لدي موعد اليوم في البلدية / دائرة الأجانب.",
        },
        {
          id: "boarding",
          germanText:
            "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
          translation: "هل يمكنك مساعدتي في الصعود بالكرسي المتحرك من فضلك؟",
        },
        {
          id: "emergency",
          germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
          translation: "حالة طوارئ! يرجى طلب المساعدة أو الإسعاف 112 فوراً.",
          urgent: true,
        },
      ],
    },
  },
  en: {
    hubTitle: "Sensory & Communication Aid Hub",
    hubSubtitle:
      "Accessible everyday tools in Trier for blind, deaf, hard-of-hearing, and non-speaking / speech-impaired residents.",
    tabVision: "Vision (AI Reader)",
    tabHearing: "Hearing (Live Captions)",
    tabSpeech: "Speech (AAC Board)",
    hearing: {
      title: "Live Captions for Deaf & Hard-of-Hearing Users",
      subtitle:
        "Converts spoken German (at City Hall, hospitals, or train stations) into large, high-contrast real-time captions on your screen.",
      startListening: "Start Microphone (Live Captions)",
      stopListening: "Stop Listening",
      listeningNow: "Listening... Please speak clearly",
      simulateDemo: "Test Sample Conversation (City Hall)",
      clear: "Clear text",
      largeCaptions: "Extra-Large Text",
      unsupported:
        "Live speech recognition is not supported in this browser. Try Chrome or Edge, or use the sample simulation below.",
      placeholder: "Spoken words will appear here in real time as large captions...",
      listenLangLabel: "Recognition Language",
      demoTranscript:
        "Guten Tag! Willkommen im Bürgeramt Trier. Bitte nehmen Sie im Wartebereich links Platz. Der barrierefreie Aufzug bringt Sie direkt in den zweiten Stock zu Zimmer 204.",
    },
    speech: {
      title: "Speech & Communication Aid (AAC)",
      subtitle:
        "Tap any card or type a custom message: the app speaks it aloud in clear German and displays it in giant text for the person in front of you.",
      quickPhrasesTitle: "Quick Trier Civic Phrases (Spoken in German)",
      customTitle: "Type custom text to speak or show full-screen",
      customPlaceholder: "Type message (e.g., Wo ist Gleis 12?)...",
      speakGerman: "Speak Aloud",
      stopSpeaking: "Stop",
      showBigCard: "Show Giant Card",
      closeBigCard: "Close",
      bigCardHint: "Hold your screen toward the clerk, driver, or doctor",
      phrases: [
        {
          id: "deaf",
          germanText:
            "Ich bin gehörlos / schwerhörig. Bitte schreiben Sie oder sprechen Sie langsam.",
          translation: "I am deaf / hard of hearing. Please write or speak slowly.",
        },
        {
          id: "speech",
          germanText:
            "Ich habe eine Sprachbehinderung. Bitte lesen Sie den Text auf meinem Bildschirm.",
          translation: "I have a speech disability. Please read the text on my screen.",
        },
        {
          id: "elevator",
          germanText:
            "Entschuldigung, wo ist der barrierefreie Aufzug oder die Rampe?",
          translation: "Excuse me, where is the accessible elevator or ramp?",
        },
        {
          id: "appointment",
          germanText:
            "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
          translation: "Hello, I have an appointment at City Hall / Foreigners Office.",
        },
        {
          id: "boarding",
          germanText:
            "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
          translation: "Could you please help me board with my wheelchair?",
        },
        {
          id: "emergency",
          germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
          translation: "Emergency! Please call for help or 112 immediately.",
          urgent: true,
        },
      ],
    },
  },
  uk: {
    hubTitle: "Центр допомоги: Зір, Слух та Мовлення",
    hubSubtitle:
      "Безбар'єрні інструменти для незрячих, нечуючих, слабочуючих та людей із порушеннями мовлення в Трірі.",
    tabVision: "Зір (ШІ-помічник)",
    tabHearing: "Слух (Живі субтитри)",
    tabSpeech: "Мовлення (AAC-дошка)",
    hearing: {
      title: "Живі субтитри для нечуючих і слабочуючих",
      subtitle:
        "Перетворює усну німецьку мову (у Ратуші, клініці чи на вокзалі) у великий висококонтрастний текст на екрані в реальному часі.",
      startListening: "Увімкнути мікрофон (субтитри)",
      stopListening: "Зупинити запис",
      listeningNow: "Слухаю... Говоріть чітко",
      simulateDemo: "Спробувати приклад (Ратуша Тріра)",
      clear: "Очистити текст",
      largeCaptions: "Дуже великий шрифт",
      unsupported:
        "Розпізнавання мовлення не підтримується в цьому браузері. Спробуйте Chrome/Edge або натисніть приклад нижче.",
      placeholder: "Тут у реальному часі з'являться великі субтитри розмови...",
      listenLangLabel: "Мова розпізнавання",
      demoTranscript:
        "Guten Tag! Willkommen im Bürgeramt Trier. Bitte nehmen Sie im Wartebereich links Platz. Der barrierefreie Aufzug bringt Sie direkt in den zweiten Stock zu Zimmer 204.",
    },
    speech: {
      title: "Помічник мовлення та спілкування (AAC)",
      subtitle:
        "Натисніть на картку або введіть текст: застосунок озвучить фразу німецькою та покаже її великими літерами співрозмовнику.",
      quickPhrasesTitle: "Швидкі фрази для Тріра (озвучуються німецькою)",
      customTitle: "Власний текст для озвучення або великого екрана",
      customPlaceholder: "Введіть повідомлення (напр. Wo ist Gleis 12?)...",
      speakGerman: "Озвучити вголос",
      stopSpeaking: "Стоп",
      showBigCard: "Показати великим шрифтом",
      closeBigCard: "Закрити",
      bigCardHint: "Просто покажіть цей екран працівнику чи лікарю",
      phrases: [
        {
          id: "deaf",
          germanText:
            "Ich bin gehörlos / schwerhörig. Bitte schreiben Sie oder sprechen Sie langsam.",
          translation: "Я нечуюча/слабочуюча людина. Будь ласка, пишіть або говоріть повільно.",
        },
        {
          id: "speech",
          germanText:
            "Ich habe eine Sprachbehinderung. Bitte lesen Sie den Text auf meinem Bildschirm.",
          translation: "Я маю порушення мовлення. Прочитайте, будь ласка, текст на моєму екрані.",
        },
        {
          id: "elevator",
          germanText:
            "Entschuldigung, wo ist der barrierefreie Aufzug oder die Rampe?",
          translation: "Вибачте, де знаходиться доступний ліфт або пандус?",
        },
        {
          id: "appointment",
          germanText:
            "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
          translation: "Добрий день, у мене сьогодні запис у Ратуші / міграційній службі.",
        },
        {
          id: "boarding",
          germanText:
            "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
          translation: "Чи могли б ви допомогти мені заїхати на кріслі колісному?",
        },
        {
          id: "emergency",
          germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
          translation: "Екстрена ситуація! Будь ласка, викличте допомогу або 112.",
          urgent: true,
        },
      ],
    },
  },
};
