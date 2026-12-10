import type { Locale } from "./types";

export interface RoutingCopy {
  title: string;
  subtitle: string;
  profileLabel: string;
  profiles: {
    manual_wheelchair: string;
    e_wheelchair: string;
    rollator: string;
  };
  profileLimitsNote: {
    manual_wheelchair: string;
    e_wheelchair: string;
    rollator: string;
  };
  fromLabel: string;
  toLabel: string;
  swapLabel: string;
  avoidHeading: string;
  avoidSteps: string;
  avoidCobblestones: string;
  avoidBarriers: string;
  avoidSteepSlopes: string;
  calculateBtn: string;
  clearBtn: string;
  readRouteBtn: string;
  stopReadBtn: string;
  distanceLabel: string;
  durationLabel: string;
  smoothSurfaceLabel: string;
  unknownSurfaceLabel: string;
  dataGapsTitle: string;
  dataGapsBody: string;
  detourSuccess: string;
  stepsHeading: string;
  smoothTag: string;
  cobbleTag: string;
  inclineWarningLabel: string;
  crossingLabel: string;
  kerbLabel: string;
  minUnit: string;
  howCalculatedTitle: string;
  howCalculatedBody: string;
  osmGraphBadge: string;
  fallbackGraphBadge: string;
  fallbackGraphNotice: string;
  noRouteTitle: string;
  noRouteBody: string;
  audioPanelTitle: string;
  playGuidance: string;
  pauseGuidance: string;
  resumeGuidance: string;
  repeatStep: string;
  prevStep: string;
  nextStep: string;
  clockFaceToggle: string;
  hapticsToggle: string;
  voiceLabel: string;
  voiceAuto: string;
  speedLabel: string;
  speechLangLabel: string;
}

export const ROUTING_COPY: Record<Locale, RoutingCopy> = {
  de: {
    title: "Barrierefreie Route planen (A → B)",
    subtitle:
      "Vorschlag auf Basis verfügbarer OpenStreetMap-Daten und Ihres Mobilitätsprofils — keine Garantie für Barrierefreiheit vor Ort.",
    profileLabel: "Mobilitätsprofil",
    profiles: {
      manual_wheelchair: "Rollstuhl (manuell)",
      e_wheelchair: "E-Rollstuhl",
      rollator: "Rollator / Kinderwagen",
    },
    profileLimitsNote: {
      manual_wheelchair: "max. ~6 % Steigung • Bordstein ≤ 3 cm • Breite ≥ 90 cm • keine Treppen",
      e_wheelchair: "max. ~10 % Steigung • Bordstein ≤ 3 cm • Breite ≥ 90 cm • keine Treppen",
      rollator: "keine Treppen • starker Schutz vor Kopfsteinpflaster • Breite ≥ 75 cm",
    },
    fromLabel: "Start (A)",
    toLabel: "Ziel (B)",
    swapLabel: "Start & Ziel tauschen",
    avoidHeading: "Vermeiden:",
    avoidSteps: "Treppen",
    avoidCobblestones: "Kopfsteinpflaster",
    avoidBarriers: "Baustellen / Hindernisse",
    avoidSteepSlopes: "Steile Steigungen",
    calculateBtn: "Route berechnen (Vorschlag)",
    clearBtn: "Route schließen",
    readRouteBtn: "Route vorlesen",
    stopReadBtn: "Stopp",
    distanceLabel: "Entfernung",
    durationLabel: "Dauer",
    smoothSurfaceLabel: "Bekannt glatter Belag",
    unknownSurfaceLabel: "Belag unbekannt",
    dataGapsTitle: "Unvollständige Kartendaten",
    dataGapsBody:
      "Für einen größeren Teil dieser Strecke fehlen in OpenStreetMap Angaben zu Belag und/oder Steigung. Fehlende Daten werden nicht als barrierefrei gewertet. Bitte die Route vor Ort prüfen — sie ist nur ein Vorschlag.",
    detourSuccess: "Aktive Hindernisse im Korridor umgangen",
    stepsHeading: "Wegbeschreibung als Textliste (Abschnitte)",
    smoothTag: "Glatt / befestigt",
    cobbleTag: "Uneben / Pflaster",
    inclineWarningLabel: "Steigung",
    crossingLabel: "Querung",
    kerbLabel: "Bordstein",
    minUnit: "Min.",
    howCalculatedTitle: "Wie wird die Route berechnet?",
    howCalculatedBody:
      "Grundlage sind echte OpenStreetMap-Straßendaten (ODbL): Treppen (highway=steps) und wheelchair=no sind gesperrt. Kopfsteinpflaster, Schotter oder Gras, schlechte Oberfläche, hohe Bordsteine, schmale Wege, Steigungen über dem Profillimit sowie aktive Hindernismeldungen erhalten hohe Strafgewichte. Fehlende Tags (Belag, Steigung, Breite) gelten nicht als barrierefrei — die App erfindet keine Werte.",
    osmGraphBadge: "OpenStreetMap-Straßennetz (ODbL)",
    fallbackGraphBadge: "Vereinfachtes Ersatznetz",
    fallbackGraphNotice:
      "Das detaillierte OpenStreetMap-Straßennetz lieferte keine passende Route. Angezeigt wird ein vereinfachtes Ersatznetz — unvollständiger und nur als grober Vorschlag zu verstehen.",
    noRouteTitle: "Keine Route gefunden",
    noRouteBody:
      "Zwischen Start und Ziel konnte unter den gewählten Einschränkungen keine Route berechnet werden. Das bedeutet nicht, dass kein Weg existiert — nur, dass mit den verfügbaren Kartendaten und Filtern kein Vorschlag möglich ist.",
    audioPanelTitle: "Schritt-für-Schritt-Sprachführung & Haptik",
    playGuidance: "Abschnitt vorlesen",
    pauseGuidance: "Pause",
    resumeGuidance: "Fortsetzen",
    repeatStep: "Wiederholen",
    prevStep: "Vorheriger",
    nextStep: "Nächster",
    clockFaceToggle: "Uhrzeit-Richtungen (z. B. bei 2 Uhr)",
    hapticsToggle: "Vibrations-Feedback",
    voiceLabel: "Stimme",
    voiceAuto: "Automatisch",
    speedLabel: "Tempo",
    speechLangLabel: "Vorlesesprache",
  },
  ar: {
    title: "توجيه مسار ميسّر بين نقطتين (A → B)",
    subtitle:
      "اقتراح مبني على بيانات OpenStreetMap المتوفرة وملف تنقّلك — دون ضمان لإمكانية الوصول في الموقع.",
    profileLabel: "ملف التنقل",
    profiles: {
      manual_wheelchair: "كرسي متحرك يدوي",
      e_wheelchair: "كرسي متحرك كهربائي",
      rollator: "مشاية طبية / عربة أطفال",
    },
    profileLimitsNote: {
      manual_wheelchair: "ميل أقصى ~6% • حافة ≤ 3 سم • عرض ≥ 90 سم • بلا درج",
      e_wheelchair: "ميل أقصى ~10% • حافة ≤ 3 سم • عرض ≥ 90 سم • بلا درج",
      rollator: "بلا درج • تجنّب شديد للحصى الخشن • عرض ≥ 75 سم",
    },
    fromLabel: "نقطة البداية (A)",
    toLabel: "الوجهة (B)",
    swapLabel: "تبديل البداية والوجهة",
    avoidHeading: "تجنّب:",
    avoidSteps: "الدرج",
    avoidCobblestones: "الحصى المرصوف",
    avoidBarriers: "الأشغال والعوائق النشطة",
    avoidSteepSlopes: "المنحدرات الشديدة",
    calculateBtn: "حساب المسار (اقتراح)",
    clearBtn: "إغلاق المسار",
    readRouteBtn: "قراءة المسار صوتياً",
    stopReadBtn: "إيقاف",
    distanceLabel: "المسافة",
    durationLabel: "المدة التقديرية",
    smoothSurfaceLabel: "سطح أملس معروف",
    unknownSurfaceLabel: "السطح غير معروف",
    dataGapsTitle: "بيانات خريطة غير مكتملة",
    dataGapsBody:
      "جزء كبير من هذا المسار يفتقد في OpenStreetMap معلومات السطح و/أو الميل. البيانات الناقصة لا تُعتبر ميسّرة. يرجى التحقق ميدانياً — المسار مجرد اقتراح.",
    detourSuccess: "تم الالتفاف وتجنّب العوائق النشطة بنجاح",
    stepsHeading: "قائمة خطوات المسار النصية",
    smoothTag: "أملس / ممهد",
    cobbleTag: "حصى / غير مستوٍ",
    inclineWarningLabel: "انحدار",
    crossingLabel: "معبر مشاة",
    kerbLabel: "حافة الرصيف",
    minUnit: "دقيقة",
    howCalculatedTitle: "كيف يتم حساب المسار؟",
    howCalculatedBody:
      "يعتمد المخطط على بيانات OpenStreetMap (ترخيص ODbL): يُمنع المرور عبر الدرج أو wheelchair=no. وتُضاف أوزان جزائية للأسطح السيئة والحواف المرتفعة والممرات الضيقة والميول فوق حد الملف وبلاغات العوائق. الوسوم الناقصة (سطح، ميل، عرض) لا تُفسَّر كميسّرة — ولا تخترع التطبيق قيماً.",
    osmGraphBadge: "شبكة شوارع OpenStreetMap (ODbL)",
    fallbackGraphBadge: "شبكة بديلة مبسّطة",
    fallbackGraphNotice:
      "لم تُرجع شبكة OpenStreetMap التفصيلية مساراً مناسباً. يُعرض شبكة بديلة مبسّطة — أقل اكتمالاً ومجرد اقتراح تقريبي.",
    noRouteTitle: "لم يُعثر على مسار",
    noRouteBody:
      "تعذّر حساب مسار بين البداية والوجهة ضمن القيود المختارة. هذا لا يعني عدم وجود طريق — بل أن البيانات والمرشّحات المتاحة لا تسمح باقتراح حالياً.",
    audioPanelTitle: "الإرشاد الصوتي خطوة بخطوة والاهتزاز",
    playGuidance: "قراءة الخطوة",
    pauseGuidance: "إيقاف مؤقت",
    resumeGuidance: "متابعة",
    repeatStep: "إعادة",
    prevStep: "السابق",
    nextStep: "التالي",
    clockFaceToggle: "اتجاهات عقارب الساعة (مثل: الساعة 2)",
    hapticsToggle: "تنبيهات الاهتزاز",
    voiceLabel: "الصوت",
    voiceAuto: "تلقائي",
    speedLabel: "السرعة",
    speechLangLabel: "لغة القراءة",
  },
  en: {
    title: "Barrier-Free Route Planner (A → B)",
    subtitle:
      "Suggestion based on available OpenStreetMap data and your mobility profile — not a guarantee of on-site accessibility.",
    profileLabel: "Mobility profile",
    profiles: {
      manual_wheelchair: "Manual wheelchair",
      e_wheelchair: "Power wheelchair",
      rollator: "Rollator / Stroller",
    },
    profileLimitsNote: {
      manual_wheelchair: "max ~6% incline • kerb ≤ 3 cm • width ≥ 90 cm • no steps",
      e_wheelchair: "max ~10% incline • kerb ≤ 3 cm • width ≥ 90 cm • no steps",
      rollator: "no steps • strong cobblestone penalty • width ≥ 75 cm",
    },
    fromLabel: "Start (A)",
    toLabel: "Destination (B)",
    swapLabel: "Swap Start & Destination",
    avoidHeading: "Avoid:",
    avoidSteps: "Steps",
    avoidCobblestones: "Cobblestones",
    avoidBarriers: "Construction / barriers",
    avoidSteepSlopes: "Steep slopes",
    calculateBtn: "Calculate route (suggestion)",
    clearBtn: "Clear route",
    readRouteBtn: "Read route aloud",
    stopReadBtn: "Stop",
    distanceLabel: "Distance",
    durationLabel: "Estimated time",
    smoothSurfaceLabel: "Confirmed smooth surface",
    unknownSurfaceLabel: "Surface unknown",
    dataGapsTitle: "Incomplete map data",
    dataGapsBody:
      "A substantial part of this path is missing OpenStreetMap surface and/or incline tags. Missing data is not treated as accessible. Please verify on site — this route is only a suggestion.",
    detourSuccess: "Routed around active barriers in corridor",
    stepsHeading: "Accessible Turn-by-Turn Route List",
    smoothTag: "Smooth / Paved",
    cobbleTag: "Rough / Cobblestone",
    inclineWarningLabel: "Incline",
    crossingLabel: "Crossing",
    kerbLabel: "Kerb",
    minUnit: "min",
    howCalculatedTitle: "How is the route calculated?",
    howCalculatedBody:
      "Powered by real OpenStreetMap highway tags (ODbL): stairs and wheelchair=no are forbidden. Rough surfaces, raised kerbs, narrow paths, steep inclines, and active barrier reports receive high penalties. Missing tags (surface, incline, width) are not assumed accessible — the app does not invent values.",
    osmGraphBadge: "OpenStreetMap street graph (ODbL)",
    fallbackGraphBadge: "Simplified fallback graph",
    fallbackGraphNotice:
      "The detailed OpenStreetMap street graph returned no suitable route. A simplified fallback graph is shown — less complete and only a rough suggestion.",
    noRouteTitle: "No route found",
    noRouteBody:
      "No route could be calculated between start and destination with the selected constraints. That does not mean no path exists — only that available map data and filters cannot produce a suggestion right now.",
    audioPanelTitle: "Turn-by-Turn Audio Guidance & Haptics",
    playGuidance: "Speak step",
    pauseGuidance: "Pause",
    resumeGuidance: "Resume",
    repeatStep: "Repeat",
    prevStep: "Previous",
    nextStep: "Next",
    clockFaceToggle: "Clock-face directions (e.g. at 2 o'clock)",
    hapticsToggle: "Haptic vibration",
    voiceLabel: "Voice",
    voiceAuto: "Automatic",
    speedLabel: "Speed",
    speechLangLabel: "Speech language",
  },
  uk: {
    title: "Безбар'єрний маршрут (A → B)",
    subtitle:
      "Пропозиція на основі наявних даних OpenStreetMap і вашого профілю мобільності — без гарантії доступності на місці.",
    profileLabel: "Профіль мобільності",
    profiles: {
      manual_wheelchair: "Крісло колісне (механічне)",
      e_wheelchair: "Електрокрісло колісне",
      rollator: "Ролятор / дитячий візок",
    },
    profileLimitsNote: {
      manual_wheelchair: "ухил до ~6 % • бордюр ≤ 3 см • ширина ≥ 90 см • без сходів",
      e_wheelchair: "ухил до ~10 % • бордюр ≤ 3 см • ширина ≥ 90 см • без сходів",
      rollator: "без сходів • сильний штраф за бруківку • ширина ≥ 75 см",
    },
    fromLabel: "Початок (A)",
    toLabel: "Призначення (B)",
    swapLabel: "Поміняти місцями",
    avoidHeading: "Уникати:",
    avoidSteps: "Сходи",
    avoidCobblestones: "Бруківка",
    avoidBarriers: "Ремонт / перешкоди",
    avoidSteepSlopes: "Круті схили",
    calculateBtn: "Побудувати маршрут (пропозиція)",
    clearBtn: "Очистити маршрут",
    readRouteBtn: "Озвучити маршрут",
    stopReadBtn: "Стоп",
    distanceLabel: "Відстань",
    durationLabel: "Орієнтовний час",
    smoothSurfaceLabel: "Підтверджено рівне покриття",
    unknownSurfaceLabel: "Покриття невідоме",
    dataGapsTitle: "Неповні дані карти",
    dataGapsBody:
      "Для значної частини цього шляху в OpenStreetMap відсутні теги покриття та/або ухилу. Відсутні дані не вважаються доступними. Перевірте маршрут на місці — це лише пропозиція.",
    detourSuccess: "Активні перешкоди успішно обійдено",
    stepsHeading: "Текстовий список ділянок маршруту",
    smoothTag: "Рівне покриття",
    cobbleTag: "Бруківка / нерівно",
    inclineWarningLabel: "Ухил",
    crossingLabel: "Перехід",
    kerbLabel: "Бордюр",
    minUnit: "хв",
    howCalculatedTitle: "Як розраховується маршрут?",
    howCalculatedBody:
      "На основі реальних даних OpenStreetMap (ODbL): сходи та wheelchair=no заборонені. Нерівне покриття, високі бордюри, вузькі проходи, круті ухили та активні перешкоди отримують штрафи. Відсутні теги (покриття, ухил, ширина) не вважаються доступними — додаток не вигадує значення.",
    osmGraphBadge: "Вулична мережа OpenStreetMap (ODbL)",
    fallbackGraphBadge: "Спрощена резервна мережа",
    fallbackGraphNotice:
      "Детальна мережа OpenStreetMap не дала відповідного маршруту. Показано спрощену резервну мережу — менш повну й лише як грубу пропозицію.",
    noRouteTitle: "Маршрут не знайдено",
    noRouteBody:
      "За обраних обмежень маршрут між початком і призначенням не вдалося розрахувати. Це не означає, що шляху немає — лише що наявні дані карти та фільтри зараз не дають пропозиції.",
    audioPanelTitle: "Покроковий голосовий супровід і вібрація",
    playGuidance: "Озвучити крок",
    pauseGuidance: "Пауза",
    resumeGuidance: "Продовжити",
    repeatStep: "Повторити",
    prevStep: "Попередній",
    nextStep: "Наступний",
    clockFaceToggle: "Напрямки за циферблатом (напр. на 2 годину)",
    hapticsToggle: "Вібраційний відгук",
    voiceLabel: "Голос",
    voiceAuto: "Автоматично",
    speedLabel: "Швидкість",
    speechLangLabel: "Мова озвучення",
  },
};
