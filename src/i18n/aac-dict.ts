import type { AacCategoryId } from "@/data/services/aac-storage";
import type { Locale } from "./types";

export interface BuiltInAacPhrase {
  id: string;
  category: AacCategoryId;
  germanText: string;
  translation: string;
  urgent?: boolean;
  /** Optional openly licensed pictogram URL (e.g. ARASAAC CC BY-NC-SA). Left empty until configured. */
  pictogramUrl?: string;
  pictogramAttribution?: string;
}

export interface AacBoardCopy {
  title: string;
  subtitle: string;
  offlineBadge: string;
  speechLangLabel: string;
  allCategories: string;
  categories: Record<AacCategoryId, string>;
  speakBtn: string;
  stopBtn: string;
  showCardBtn: string;
  closeCardBtn: string;
  bigCardHint: string;
  emergencyCardTitle: string;
  emergencyCardPrefix: string;
  emergencyCardPlaceholder: string;
  emergencyCardEditBtn: string;
  emergencyCardSaveBtn: string;
  emergencyCardSavedHint: string;
  typeToSpeakTitle: string;
  typeToSpeakPlaceholder: string;
  suggestionsLabel: string;
  wordSuggestions: string[];
  clearTextBtn: string;
  myPhrasesTitle: string;
  myPhrasesEmpty: string;
  addPhraseTitle: string;
  phraseTextLabel: string;
  phraseTextPlaceholder: string;
  phraseShortLabel: string;
  phraseShortPlaceholder: string;
  phraseCategoryLabel: string;
  addPhraseBtn: string;
  saveEditBtn: string;
  cancelEditBtn: string;
  editBtn: string;
  deleteBtn: string;
  moveUpBtn: string;
  moveDownBtn: string;
  customBadge: string;
  phrases: BuiltInAacPhrase[];
}

export const AAC_BOARD_COPY: Record<Locale, AacBoardCopy> = {
  de: {
    title: "Sprech- & Kommunikationshilfe (AAC-Tafel)",
    subtitle:
      "Tippen Sie auf eine Karte oder schreiben Sie einen Text: Die App spricht den Satz in der gewählten Sprache laut aus oder zeigt ihn als Vollbild-Karte.",
    offlineBadge: "Funktioniert auch offline (lokal gespeichert)",
    speechLangLabel: "Vorlesesprache",
    allCategories: "Alle",
    categories: {
      behoerde: "Behörde",
      arzt: "Arzt/Apotheke",
      bus_bahn: "Bus & Bahn",
      einkaufen: "Einkaufen",
      notfall: "Notfall",
      smalltalk: "Smalltalk",
    },
    speakBtn: "Vorlesen",
    stopBtn: "Stopp",
    showCardBtn: "Karte groß zeigen",
    closeCardBtn: "Schließen",
    bigCardHint: "Zeigen Sie diese Karte Ihrem Gegenüber",
    emergencyCardTitle: "Persönliche Notfall-Karte",
    emergencyCardPrefix: "Ich kann nicht sprechen. Bitte lesen Sie:",
    emergencyCardPlaceholder:
      "Eigene wichtige Infos (z. B. Name, Allergien, Medikamente, Notfallkontakt)...",
    emergencyCardEditBtn: "Infos bearbeiten",
    emergencyCardSaveBtn: "Lokal speichern",
    emergencyCardSavedHint: "Nur lokal auf diesem Gerät gespeichert.",
    typeToSpeakTitle: "Schreiben & Vorlesen (mit Wortvorschlägen)",
    typeToSpeakPlaceholder: "Nachricht eintippen (z. B. Wo ist Gleis 12?)...",
    suggestionsLabel: "Schnelle Wortvorschläge:",
    wordSuggestions: [
      "Bitte",
      "Danke",
      "Entschuldigung",
      "Ich brauche Hilfe.",
      "Können Sie das bitte aufschreiben?",
      "Bitte langsamer sprechen.",
      "Wo ist der Aufzug?",
      "Einen Moment bitte.",
    ],
    clearTextBtn: "Löschen",
    myPhrasesTitle: "Eigene Sätze (lokal gespeichert)",
    myPhrasesEmpty: "Noch keine eigenen Sätze angelegt.",
    addPhraseTitle: "Eigenen Satz hinzufügen",
    phraseTextLabel: "Satz zum Vorlesen / Anzeigen",
    phraseTextPlaceholder: "z. B. Ich wohne in Trier-Süd.",
    phraseShortLabel: "Kurztitel (optional)",
    phraseShortPlaceholder: "z. B. Adresse",
    phraseCategoryLabel: "Kategorie",
    addPhraseBtn: "Satz speichern",
    saveEditBtn: "Änderung speichern",
    cancelEditBtn: "Abbrechen",
    editBtn: "Bearbeiten",
    deleteBtn: "Löschen",
    moveUpBtn: "Nach oben",
    moveDownBtn: "Nach unten",
    customBadge: "Eigener Satz",
    phrases: [
      {
        id: "beh-termin",
        category: "behoerde",
        germanText: "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
        translation: "Termin bei der Behörde",
      },
      {
        id: "beh-formular",
        category: "behoerde",
        germanText: "Ich habe eine Sprechbehinderung. Können Sie mir bitte beim Formular helfen?",
        translation: "Hilfe beim Formular",
      },
      {
        id: "arzt-rezept",
        category: "arzt",
        germanText: "Guten Tag, ich möchte mein Rezept einlösen / habe einen Arzttermin.",
        translation: "Rezept oder Arzttermin",
      },
      {
        id: "arzt-schmerz",
        category: "arzt",
        germanText: "Ich habe Schmerzen. Bitte stellen Sie mir Ja/Nein-Fragen.",
        translation: "Schmerzen – Ja/Nein-Fragen",
      },
      {
        id: "bus-einstieg",
        category: "bus_bahn",
        germanText: "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
        translation: "Einstiegshilfe Bus / Bahn",
      },
      {
        id: "bus-haltestelle",
        category: "bus_bahn",
        germanText: "Entschuldigung, hält dieser Bus am Hauptbahnhof / an der Porta Nigra?",
        translation: "Nach Haltestelle fragen",
      },
      {
        id: "eink-bezahlen",
        category: "einkaufen",
        germanText: "Ich möchte bitte mit Karte bezahlen. Können Sie den Betrag zeigen?",
        translation: "Mit Karte bezahlen",
      },
      {
        id: "eink-hilfe",
        category: "einkaufen",
        germanText: "Entschuldigung, können Sie mir bitte etwas aus dem Regal reichen?",
        translation: "Hilfe im Geschäft",
      },
      {
        id: "not-112",
        category: "notfall",
        germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
        translation: "Dringender Notfall (112)",
        urgent: true,
      },
      {
        id: "not-kontakt",
        category: "notfall",
        germanText: "Mir geht es nicht gut. Bitte verständigen Sie meine Notfallkontaktperson.",
        translation: "Notfallkontakt benachrichtigen",
        urgent: true,
      },
      {
        id: "small-hallo",
        category: "smalltalk",
        germanText: "Hallo! Schön, Sie zu sehen. Einen Augenblick, ich tippe meine Antwort.",
        translation: "Begrüßung & Geduld bitten",
      },
      {
        id: "small-danke",
        category: "smalltalk",
        germanText: "Vielen Dank für Ihre Geduld und Ihre freundliche Hilfe!",
        translation: "Herzlichen Dank",
      },
    ],
  },
  en: {
    title: "Speech & Communication Aid (AAC Board)",
    subtitle:
      "Tap a card or type a message: the app speaks it aloud in your chosen language or shows it as a full-screen large card.",
    offlineBadge: "Works offline (stored locally)",
    speechLangLabel: "Speech language",
    allCategories: "All",
    categories: {
      behoerde: "City Office",
      arzt: "Doctor/Pharmacy",
      bus_bahn: "Bus & Train",
      einkaufen: "Shopping",
      notfall: "Emergency",
      smalltalk: "Smalltalk",
    },
    speakBtn: "Speak",
    stopBtn: "Stop",
    showCardBtn: "Show big card",
    closeCardBtn: "Close",
    bigCardHint: "Show this full-screen card to the other person",
    emergencyCardTitle: "Personal Emergency Card",
    emergencyCardPrefix: "I cannot speak. Please read:",
    emergencyCardPlaceholder:
      "Your important info (e.g. name, allergies, medication, emergency contact)...",
    emergencyCardEditBtn: "Edit info",
    emergencyCardSaveBtn: "Save locally",
    emergencyCardSavedHint: "Saved only locally on this device.",
    typeToSpeakTitle: "Type to Speak (with word suggestions)",
    typeToSpeakPlaceholder: "Type message (e.g., Where is platform 12?)...",
    suggestionsLabel: "Quick word suggestions:",
    wordSuggestions: [
      "Please",
      "Thank you",
      "Excuse me",
      "I need help.",
      "Could you write that down?",
      "Please speak slowly.",
      "Where is the elevator?",
      "One moment please.",
    ],
    clearTextBtn: "Clear",
    myPhrasesTitle: "My Own Phrases (saved locally)",
    myPhrasesEmpty: "No custom phrases added yet.",
    addPhraseTitle: "Add your own phrase",
    phraseTextLabel: "Phrase to speak / display",
    phraseTextPlaceholder: "e.g., I live in Trier-Süd.",
    phraseShortLabel: "Short label (optional)",
    phraseShortPlaceholder: "e.g., Address",
    phraseCategoryLabel: "Category",
    addPhraseBtn: "Save phrase",
    saveEditBtn: "Save changes",
    cancelEditBtn: "Cancel",
    editBtn: "Edit",
    deleteBtn: "Delete",
    moveUpBtn: "Move up",
    moveDownBtn: "Move down",
    customBadge: "Custom",
    phrases: [
      {
        id: "beh-termin",
        category: "behoerde",
        germanText: "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
        translation: "Appointment at City Hall / Foreigners Office",
      },
      {
        id: "beh-formular",
        category: "behoerde",
        germanText: "Ich habe eine Sprechbehinderung. Können Sie mir bitte beim Formular helfen?",
        translation: "Help with a form",
      },
      {
        id: "arzt-rezept",
        category: "arzt",
        germanText: "Guten Tag, ich möchte mein Rezept einlösen / habe einen Arzttermin.",
        translation: "Prescription or doctor appointment",
      },
      {
        id: "arzt-schmerz",
        category: "arzt",
        germanText: "Ich habe Schmerzen. Bitte stellen Sie mir Ja/Nein-Fragen.",
        translation: "In pain – please ask Yes/No questions",
      },
      {
        id: "bus-einstieg",
        category: "bus_bahn",
        germanText: "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
        translation: "Wheelchair boarding help",
      },
      {
        id: "bus-haltestelle",
        category: "bus_bahn",
        germanText: "Entschuldigung, hält dieser Bus am Hauptbahnhof / an der Porta Nigra?",
        translation: "Ask about bus stop",
      },
      {
        id: "eink-bezahlen",
        category: "einkaufen",
        germanText: "Ich möchte bitte mit Karte bezahlen. Können Sie den Betrag zeigen?",
        translation: "Pay by card",
      },
      {
        id: "eink-hilfe",
        category: "einkaufen",
        germanText: "Entschuldigung, können Sie mir bitte etwas aus dem Regal reichen?",
        translation: "Help reaching a shelf",
      },
      {
        id: "not-112",
        category: "notfall",
        germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
        translation: "Urgent emergency (112)",
        urgent: true,
      },
      {
        id: "not-kontakt",
        category: "notfall",
        germanText: "Mir geht es nicht gut. Bitte verständigen Sie meine Notfallkontaktperson.",
        translation: "Notify emergency contact",
        urgent: true,
      },
      {
        id: "small-hallo",
        category: "smalltalk",
        germanText: "Hallo! Schön, Sie zu sehen. Einen Augenblick, ich tippe meine Antwort.",
        translation: "Greeting & please wait while typing",
      },
      {
        id: "small-danke",
        category: "smalltalk",
        germanText: "Vielen Dank für Ihre Geduld und Ihre freundliche Hilfe!",
        translation: "Thank you for your patience",
      },
    ],
  },
  ar: {
    title: "لوحة النطق والتواصل السريع (AAC)",
    subtitle:
      "اضغط على أي بطاقة أو اكتب رسالتك: ينطق التطبيق الجملة باللغة المختارة أو يعرضها بملء الشاشة بخط ضخم.",
    offlineBadge: "يعمل بدون إنترنت (محفوظ محلياً)",
    speechLangLabel: "لغة النطق الصوتي",
    allCategories: "الكل",
    categories: {
      behoerde: "الدوائر الحكومية",
      arzt: "طبيب / صيدلية",
      bus_bahn: "حافلة وقطار",
      einkaufen: "التسوق",
      notfall: "طوارئ",
      smalltalk: "حديث يومي",
    },
    speakBtn: "نطق",
    stopBtn: "إيقاف",
    showCardBtn: "عرض بطاقة مكبّرة",
    closeCardBtn: "إغلاق",
    bigCardHint: "اعرض هذه البطاقة بملء الشاشة للشخص المقابل",
    emergencyCardTitle: "بطاقة الطوارئ الشخصية",
    emergencyCardPrefix: "لا أستطيع التحدث. يُرجى القراءة:",
    emergencyCardPlaceholder:
      "معلوماتك المهمة (مثلاً: الاسم، الحساسية، الأدوية، رقم جهة اتصال للطوارئ)...",
    emergencyCardEditBtn: "تعديل المعلومات",
    emergencyCardSaveBtn: "حفظ محلياً",
    emergencyCardSavedHint: "تُحفظ محلياً على جهازك فقط.",
    typeToSpeakTitle: "الكتابة للنطق (مع اقتراحات سريعة)",
    typeToSpeakPlaceholder: "اكتب رسالتك هنا (مثلاً: Wo ist Gleis 12?)...",
    suggestionsLabel: "اقتراحات كلمات سريعة:",
    wordSuggestions: [
      "من فضلك",
      "شكراً لك",
      "عفواً",
      "أحتاج إلى مساعدة.",
      "هل يمكنك كتابة ذلك؟",
      "يرجى التحدث ببطء.",
      "أين المصعد؟",
      "لحظة من فضلك.",
    ],
    clearTextBtn: "مسح",
    myPhrasesTitle: "عباراتي الخاصة (محفوظة محلياً)",
    myPhrasesEmpty: "لم تضف عبارات خاصة بعد.",
    addPhraseTitle: "إضافة عبارة خاصة",
    phraseTextLabel: "العبارة للنطق أو العرض",
    phraseTextPlaceholder: "مثلاً: Ich wohne in Trier-Süd.",
    phraseShortLabel: "عنوان مختصر (اختياري)",
    phraseShortPlaceholder: "مثلاً: العنوان",
    phraseCategoryLabel: "التصنيف",
    addPhraseBtn: "حفظ العبارة",
    saveEditBtn: "حفظ التعديل",
    cancelEditBtn: "إلغاء",
    editBtn: "تعديل",
    deleteBtn: "حذف",
    moveUpBtn: "تحريك للأعلى",
    moveDownBtn: "تحريك للأسفل",
    customBadge: "عبارة خاصة",
    phrases: [
      {
        id: "beh-termin",
        category: "behoerde",
        germanText: "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
        translation: "لدي موعد اليوم في البلدية / دائرة الأجانب",
      },
      {
        id: "beh-formular",
        category: "behoerde",
        germanText: "Ich habe eine Sprechbehinderung. Können Sie mir bitte beim Formular helfen?",
        translation: "أحتاج مساعدة في تعبئة الاستمارة",
      },
      {
        id: "arzt-rezept",
        category: "arzt",
        germanText: "Guten Tag, ich möchte mein Rezept einlösen / habe einen Arzttermin.",
        translation: "صرف وصفة طبية أو موعد عند الطبيب",
      },
      {
        id: "arzt-schmerz",
        category: "arzt",
        germanText: "Ich habe Schmerzen. Bitte stellen Sie mir Ja/Nein-Fragen.",
        translation: "أشعر بألم — يرجى طرح أسئلة بنعم أو لا",
      },
      {
        id: "bus-einstieg",
        category: "bus_bahn",
        germanText: "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
        translation: "مساعدة الصعود بالكرسي المتحرك للحافلة أو القطار",
      },
      {
        id: "bus-haltestelle",
        category: "bus_bahn",
        germanText: "Entschuldigung, hält dieser Bus am Hauptbahnhof / an der Porta Nigra?",
        translation: "السؤال عن موقف الحافلة",
      },
      {
        id: "eink-bezahlen",
        category: "einkaufen",
        germanText: "Ich möchte bitte mit Karte bezahlen. Können Sie den Betrag zeigen?",
        translation: "الدفع بالبطاقة وإظهار المبلغ",
      },
      {
        id: "eink-hilfe",
        category: "einkaufen",
        germanText: "Entschuldigung, können Sie mir bitte etwas aus dem Regal reichen?",
        translation: "طلب مساعدة في المتجر",
      },
      {
        id: "not-112",
        category: "notfall",
        germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
        translation: "طوارئ! يرجى الاتصال بالإسعاف 112 فوراً",
        urgent: true,
      },
      {
        id: "not-kontakt",
        category: "notfall",
        germanText: "Mir geht es nicht gut. Bitte verständigen Sie meine Notfallkontaktperson.",
        translation: "لست بخير — يرجى إبلاغ جهة اتصال الطوارئ",
        urgent: true,
      },
      {
        id: "small-hallo",
        category: "smalltalk",
        germanText: "Hallo! Schön, Sie zu sehen. Einen Augenblick, ich tippe meine Antwort.",
        translation: "تحية وطلب لحظة لكتابة الرد",
      },
      {
        id: "small-danke",
        category: "smalltalk",
        germanText: "Vielen Dank für Ihre Geduld und Ihre freundliche Hilfe!",
        translation: "شكراً جزيلاً لصبرك ومساعدتك",
      },
    ],
  },
  uk: {
    title: "Дошка спілкування та озвучення (AAC)",
    subtitle:
      "Натисніть картку або введіть текст: застосунок озвучить фразу обраною мовою або покаже її великим текстом на весь екран.",
    offlineBadge: "Працює офлайн (зберігається локально)",
    speechLangLabel: "Мова озвучення",
    allCategories: "Усі",
    categories: {
      behoerde: "Установи",
      arzt: "Лікар / Аптека",
      bus_bahn: "Автобус і поїзд",
      einkaufen: "Покупки",
      notfall: "Екстрено",
      smalltalk: "Повсякденне",
    },
    speakBtn: "Озвучити",
    stopBtn: "Стоп",
    showCardBtn: "Показати картку",
    closeCardBtn: "Закрити",
    bigCardHint: "Покажіть цю картку співрозмовнику",
    emergencyCardTitle: "Особиста екстрена картка",
    emergencyCardPrefix: "Я не можу говорити. Прочитайте, будь ласка:",
    emergencyCardPlaceholder:
      "Важлива інформація (ім'я, алергії, ліки, екстрений контакт)...",
    emergencyCardEditBtn: "Редагувати дані",
    emergencyCardSaveBtn: "Зберегти локально",
    emergencyCardSavedHint: "Зберігається лише локально на цьому пристрої.",
    typeToSpeakTitle: "Введення для озвучення (з підказками слів)",
    typeToSpeakPlaceholder: "Введіть повідомлення (напр., Wo ist Gleis 12?)...",
    suggestionsLabel: "Швидкі підказки:",
    wordSuggestions: [
      "Будь ласка",
      "Дякую",
      "Вибачте",
      "Мені потрібна допомога.",
      "Можете це записати?",
      "Говоріть повільніше.",
      "Де ліфт?",
      "Хвилинку, будь ласка.",
    ],
    clearTextBtn: "Очистити",
    myPhrasesTitle: "Мої власні фрази (локально)",
    myPhrasesEmpty: "Власних фраз ще немає.",
    addPhraseTitle: "Додати власну фразу",
    phraseTextLabel: "Фраза для озвучення / показу",
    phraseTextPlaceholder: "напр., Ich wohne in Trier-Süd.",
    phraseShortLabel: "Коротка назва (необов'язково)",
    phraseShortPlaceholder: "напр., Адреса",
    phraseCategoryLabel: "Категорія",
    addPhraseBtn: "Зберегти фразу",
    saveEditBtn: "Зберегти зміни",
    cancelEditBtn: "Скасувати",
    editBtn: "Редагувати",
    deleteBtn: "Видалити",
    moveUpBtn: "Вгору",
    moveDownBtn: "Вниз",
    customBadge: "Власна фраза",
    phrases: [
      {
        id: "beh-termin",
        category: "behoerde",
        germanText: "Guten Tag, ich habe heute einen Termin im Rathaus / in der Ausländerbehörde.",
        translation: "Запис у Ратуші / міграційній службі",
      },
      {
        id: "beh-formular",
        category: "behoerde",
        germanText: "Ich habe eine Sprechbehinderung. Können Sie mir bitte beim Formular helfen?",
        translation: "Допомога з формою",
      },
      {
        id: "arzt-rezept",
        category: "arzt",
        germanText: "Guten Tag, ich möchte mein Rezept einlösen / habe einen Arzttermin.",
        translation: "Рецепт або прийом у лікаря",
      },
      {
        id: "arzt-schmerz",
        category: "arzt",
        germanText: "Ich habe Schmerzen. Bitte stellen Sie mir Ja/Nein-Fragen.",
        translation: "Біль – ставте питання Так/Ні",
      },
      {
        id: "bus-einstieg",
        category: "bus_bahn",
        germanText: "Könnten Sie mir bitte beim Einsteigen mit dem Rollstuhl helfen?",
        translation: "Допомога при посадці на кріслі колісному",
      },
      {
        id: "bus-haltestelle",
        category: "bus_bahn",
        germanText: "Entschuldigung, hält dieser Bus am Hauptbahnhof / an der Porta Nigra?",
        translation: "Запитати про зупинку",
      },
      {
        id: "eink-bezahlen",
        category: "einkaufen",
        germanText: "Ich möchte bitte mit Karte bezahlen. Können Sie den Betrag zeigen?",
        translation: "Оплата карткою",
      },
      {
        id: "eink-hilfe",
        category: "einkaufen",
        germanText: "Entschuldigung, können Sie mir bitte etwas aus dem Regal reichen?",
        translation: "Допомога в магазині",
      },
      {
        id: "not-112",
        category: "notfall",
        germanText: "Notfall! Bitte rufen Sie sofort Hilfe oder den Notruf 112.",
        translation: "Терміновий виклик (112)",
        urgent: true,
      },
      {
        id: "not-kontakt",
        category: "notfall",
        germanText: "Mir geht es nicht gut. Bitte verständigen Sie meine Notfallkontaktperson.",
        translation: "Повідомити екстрений контакт",
        urgent: true,
      },
      {
        id: "small-hallo",
        category: "smalltalk",
        germanText: "Hallo! Schön, Sie zu sehen. Einen Augenblick, ich tippe meine Antwort.",
        translation: "Привітання та прохання зачекати",
      },
      {
        id: "small-danke",
        category: "smalltalk",
        germanText: "Vielen Dank für Ihre Geduld und Ihre freundliche Hilfe!",
        translation: "Щиро дякую за допомогу",
      },
    ],
  },
};
