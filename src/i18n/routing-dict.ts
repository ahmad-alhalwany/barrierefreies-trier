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
      "Berechnet den Weg anhand echter OpenStreetMap-Straßenbeläge – angepasst an Ihr Mobilitätsprofil.",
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
    calculateBtn: "Barrierefreie Route berechnen",
    clearBtn: "Route schließen",
    readRouteBtn: "Route vorlesen",
    stopReadBtn: "Stopp",
    distanceLabel: "Entfernung",
    durationLabel: "Dauer",
    smoothSurfaceLabel: "Glatter Belag",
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
      "Grundlage sind echte OpenStreetMap-Straßendaten (ODbL): Treppen (highway=steps) und wheelchair=no sind gesperrt. Kopfsteinpflaster, Schotter oder Gras (surface=sett/cobblestone/gravel/grass), schlechte Oberfläche (smoothness=bad+), hohe Bordsteine (> 3 cm / kerb=raised), schmale Wege (< 90 cm), Steigungen über dem Profillimit (~6 % Rollstuhl, ~10 % E-Rollstuhl) sowie aktive Hindernismeldungen erhalten hohe Strafgewichte.",
    osmGraphBadge: "OpenStreetMap-Straßennetz (ODbL)",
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
      "يحسب المسار بالاعتماد على بيانات أسطح الشوارع الحقيقية من OpenStreetMap وحسب ملف التنقل المختار.",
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
    calculateBtn: "حساب المسار الميسّر",
    clearBtn: "إغلاق المسار",
    readRouteBtn: "قراءة المسار صوتياً",
    stopReadBtn: "إيقاف",
    distanceLabel: "المسافة",
    durationLabel: "المدة التقديرية",
    smoothSurfaceLabel: "نسبة الطريق الأملس",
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
      "يعتمد المخطط على بيانات OpenStreetMap (ترخيص ODbL): يُمنع المرور عبر الدرج (highway=steps) أو wheelchair=no. وتُضاف أوزان جزائية عالية للحصى والعشب والأسطح السيئة وحواف الأرصفة المرتفعة (> 3 سم) والممرات الضيقة (< 90 سم) والميول فوق حد الملف (~6% لليدوي، ~10% للكهربائي) وبلاغات العوائق النشطة.",
    osmGraphBadge: "شبكة شوارع OpenStreetMap (ODbL)",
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
      "Calculates routes using real OpenStreetMap surface tags adapted to your mobility profile.",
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
    calculateBtn: "Calculate Accessible Route",
    clearBtn: "Clear route",
    readRouteBtn: "Read route aloud",
    stopReadBtn: "Stop",
    distanceLabel: "Distance",
    durationLabel: "Estimated time",
    smoothSurfaceLabel: "Smooth pavement",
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
      "Powered by real OpenStreetMap highway tags (ODbL): stairs (highway=steps) and wheelchair=no are forbidden. Cobblestones, gravel, grass, poor smoothness (bad+), raised kerbs (> 3 cm), narrow paths (< 90 cm), inclines above the profile limit (~6% manual, ~10% e-wheelchair), and active barrier reports receive high penalties.",
    osmGraphBadge: "OpenStreetMap street graph (ODbL)",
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
      "Розраховує маршрут за реальними тегами покриття OpenStreetMap відповідно до профілю мобільності.",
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
    calculateBtn: "Побудувати маршрут",
    clearBtn: "Очистити маршрут",
    readRouteBtn: "Озвучити маршрут",
    stopReadBtn: "Стоп",
    distanceLabel: "Відстань",
    durationLabel: "Орієнтовний час",
    smoothSurfaceLabel: "Рівне покриття",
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
      "На основі реальних даних OpenStreetMap (ODbL): сходи (highway=steps) та wheelchair=no заборонені. Бруківка, гравій, трава, погана рівність (smoothness=bad+), високі бордюри (> 3 см), вузькі проходи (< 90 см), ухили вище ліміту профілю (~6 % механічне, ~10 % електрокрісло) та активні перешкоди отримують високі штрафи.",
    osmGraphBadge: "Вулична мережа OpenStreetMap (ODbL)",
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
