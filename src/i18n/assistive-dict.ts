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
    pauseListening: string;
    resumeListening: string;
    listeningNow: string;
    pausedLabel: string;
    simulateDemo: string;
    clear: string;
    largeCaptions: string;
    fontSizeLabel: string;
    fullscreenEnter: string;
    fullscreenExit: string;
    singleMode: string;
    conversationMode: string;
    officialPaneTitle: string;
    replyPaneTitle: string;
    rotateReply180: string;
    replyPlaceholder: string;
    showReplyBtn: string;
    speakReplyBtn: string;
    clearReplyBtn: string;
    replyEmptyHint: string;
    localOnlyNotice: string;
    saveLocalBtn: string;
    savedLocalBadge: string;
    deleteSavedBtn: string;
    unsupported: string;
    useTypingModeBtn: string;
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
      "Barrierefreie Werkzeuge für blinde und sehbehinderte Menschen, gehörlose und schwerhörige Menschen sowie Menschen mit Sprechbehinderung im Alltag in Trier.",
    tabVision: "Sehen (KI-Sehhilfe)",
    tabHearing: "Hören (Live-Untertitel)",
    tabSpeech: "Sprechen (Kommunikation)",
    hearing: {
      title: "Live-Untertitel für gehörlose & schwerhörige Menschen",
      subtitle:
        "Wandelt gesprochene Sprache (z. B. im Rathaus, beim Arzt oder am Bahnhof) in Echtzeit in großen, kontrastreichen Text um – inklusive Gesprächsmodus.",
      startListening: "Mikrofon starten (Live-Text)",
      stopListening: "Aufnahme stoppen",
      pauseListening: "Pausieren",
      resumeListening: "Fortsetzen",
      listeningNow: "Hört zu... Bitte deutlich sprechen",
      pausedLabel: "Pausiert",
      simulateDemo: "Beispiel-Gespräch (Rathaus) testen",
      clear: "Text löschen",
      largeCaptions: "Sehr große Schrift",
      fontSizeLabel: "Schriftgröße",
      fullscreenEnter: "Vollbild",
      fullscreenExit: "Vollbild schließen",
      singleMode: "Untertitel-Ansicht",
      conversationMode: "Gesprächsmodus (Geteilter Bildschirm)",
      officialPaneTitle: "Gegenüber (Live-Untertitel)",
      replyPaneTitle: "Ihre Antwort (Großanzeige & Sprachausgabe)",
      rotateReply180: "Antwort um 180° drehen (für Gegenüber)",
      replyPlaceholder: "Antwort eintippen (z. B. Bitte langsamer sprechen)...",
      showReplyBtn: "Groß anzeigen",
      speakReplyBtn: "Laut vorlesen",
      clearReplyBtn: "Antwort löschen",
      replyEmptyHint: "Tippen Sie unten Ihre Antwort ein – sie erscheint hier in sehr großer Schrift.",
      localOnlyNotice: "Datenschutz: Das Transkript wird nur lokal auf diesem Gerät gespeichert.",
      saveLocalBtn: "Lokal speichern",
      savedLocalBadge: "Lokal gespeichert",
      deleteSavedBtn: "Gespeichertes Transkript löschen",
      unsupported:
        "Live-Spracherkennung wird in diesem Browser nicht unterstützt. Sie können stattdessen direkt den Gesprächs-/Tippmodus nutzen.",
      useTypingModeBtn: "Jetzt Tippmodus öffnen",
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
            "Ich habe eine Sprechbehinderung. Bitte lesen Sie den Text auf meinem Bildschirm.",
          translation: "Hinweis auf Sprechbehinderung",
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
        "يحوّل كلام الموظف أو الطبيب إلى نص ضخم وعالي التباين فوراً على الشاشة — مع وضع المحادثة بشاشة مقسومة.",
      startListening: "تشغيل الميكروفون (نسخ فوري)",
      stopListening: "إيقاف الاستماع",
      pauseListening: "إيقاف مؤقت",
      resumeListening: "استئناف",
      listeningNow: "جارٍ الاستماع... يُرجى التحدث بوضوح",
      pausedLabel: "متوقف مؤقتاً",
      simulateDemo: "تجربة محادثة مثال (بلدية ترير)",
      clear: "مسح النص",
      largeCaptions: "خط ضخم جداً",
      fontSizeLabel: "حجم الخط",
      fullscreenEnter: "ملء الشاشة",
      fullscreenExit: "إغلاق ملء الشاشة",
      singleMode: "عرض الترجمة فقط",
      conversationMode: "وضع المحادثة (شاشة مقسومة)",
      officialPaneTitle: "كلام الطرف الآخر (ترجمة فورية)",
      replyPaneTitle: "ردك (عرض مكبّر ونطق صوتي)",
      rotateReply180: "تدوير الرد 180° (ليقرأه المقابل)",
      replyPlaceholder: "اكتب ردك هنا (مثلاً: يرجى التحدث ببطء)...",
      showReplyBtn: "عرض بخط كبير",
      speakReplyBtn: "نطق صوتي",
      clearReplyBtn: "مسح الرد",
      replyEmptyHint: "اكتب ردك في الأسفل ليظهر هنا بخط كبير وعالي التباين.",
      localOnlyNotice: "الخصوصية: يُحفظ النص محلياً على جهازك فقط ولا يُرسل لأي خادم.",
      saveLocalBtn: "حفظ محلياً",
      savedLocalBadge: "محفوظ محلياً",
      deleteSavedBtn: "حذف النص المحفوظ",
      unsupported:
        "التعرّف الصوتي المباشر غير مدعوم في هذا المتصفح. يمكنك استخدام وضع الكتابة والمحادثة مباشرةً كبديل.",
      useTypingModeBtn: "فتح وضع الكتابة الآن",
      placeholder: "سيظهر هنا كل ما يُقال مباشرةً كنص كبير وواضح...",
      listenLangLabel: "لغة التعرّف الصوتي",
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
      title: "Live Captions for Deaf & Hard-of-Hearing People",
      subtitle:
        "Converts spoken speech (at City Hall, hospitals, or train stations) into very large, high-contrast real-time captions — including split-screen Conversation Mode.",
      startListening: "Start Microphone (Live Captions)",
      stopListening: "Stop Listening",
      pauseListening: "Pause",
      resumeListening: "Resume",
      listeningNow: "Listening... Please speak clearly",
      pausedLabel: "Paused",
      simulateDemo: "Test Sample Conversation (City Hall)",
      clear: "Clear text",
      largeCaptions: "Extra-Large Text",
      fontSizeLabel: "Text size",
      fullscreenEnter: "Fullscreen",
      fullscreenExit: "Exit fullscreen",
      singleMode: "Single Captions",
      conversationMode: "Conversation Mode (Split Screen)",
      officialPaneTitle: "Other Person (Live Captions)",
      replyPaneTitle: "Your Reply (Large Text & Read Aloud)",
      rotateReply180: "Rotate reply 180° (for other person)",
      replyPlaceholder: "Type your reply (e.g., Please speak slowly)...",
      showReplyBtn: "Show large",
      speakReplyBtn: "Read aloud",
      clearReplyBtn: "Clear reply",
      replyEmptyHint: "Type your reply below — it will appear here in very large text.",
      localOnlyNotice: "Privacy: Transcripts are saved only locally on this device.",
      saveLocalBtn: "Save locally",
      savedLocalBadge: "Saved locally",
      deleteSavedBtn: "Delete saved transcript",
      unsupported:
        "Live speech recognition is not supported in this browser. You can use the typing / conversation mode right away instead.",
      useTypingModeBtn: "Open typing mode",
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
      title: "Живі субтитри для глухих і слабочуючих людей",
      subtitle:
        "Перетворює усне мовлення (у Ратуші, клініці чи на вокзалі) у великий висококонтрастний текст у реальному часі — включно з режимом розмови.",
      startListening: "Увімкнути мікрофон (субтитри)",
      stopListening: "Зупинити запис",
      pauseListening: "Пауза",
      resumeListening: "Продовжити",
      listeningNow: "Слухаю... Говоріть чітко",
      pausedLabel: "На паузі",
      simulateDemo: "Спробувати приклад (Ратуша Тріра)",
      clear: "Очистити текст",
      largeCaptions: "Дуже великий шрифт",
      fontSizeLabel: "Розмір шрифту",
      fullscreenEnter: "На весь екран",
      fullscreenExit: "Вийти з повного екрана",
      singleMode: "Лише субтитри",
      conversationMode: "Режим розмови (Розділений екран)",
      officialPaneTitle: "Співрозмовник (Живі субтитри)",
      replyPaneTitle: "Ваша відповідь (Великий текст і озвучення)",
      rotateReply180: "Повернути відповідь на 180° (для співрозмовника)",
      replyPlaceholder: "Введіть відповідь (напр., Говоріть повільніше)...",
      showReplyBtn: "Показати великим",
      speakReplyBtn: "Озвучити вголос",
      clearReplyBtn: "Очистити відповідь",
      replyEmptyHint: "Введіть відповідь нижче — вона з'явиться тут дуже великим шрифтом.",
      localOnlyNotice: "Конфіденційність: стенограма зберігається лише локально на цьому пристрої.",
      saveLocalBtn: "Зберегти локально",
      savedLocalBadge: "Збережено локально",
      deleteSavedBtn: "Видалити збережену стенограму",
      unsupported:
        "Розпізнавання мовлення не підтримується в цьому браузері. Натомість ви можете одразу скористатися режимом введення тексту.",
      useTypingModeBtn: "Відкрити режим введення",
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
