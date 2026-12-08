import type { Locale } from "./types";

export interface RoutingCopy {
  title: string;
  subtitle: string;
  fromLabel: string;
  toLabel: string;
  swapLabel: string;
  avoidCobblestones: string;
  avoidBarriers: string;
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
  minUnit: string;
}

export const ROUTING_COPY: Record<Locale, RoutingCopy> = {
  de: {
    title: "Barrierefreie Route planen (A → B)",
    subtitle:
      "Berechnet den sichersten Weg durch Trier – umgeht aktive Baustellen und historisches Kopfsteinpflaster.",
    fromLabel: "Start (A)",
    toLabel: "Ziel (B)",
    swapLabel: "Start & Ziel tauschen",
    avoidCobblestones: "Kopfsteinpflaster vermeiden",
    avoidBarriers: "Aktive Hindernisse umgehen",
    calculateBtn: "Barrierefreie Route berechnen",
    clearBtn: "Route schließen",
    readRouteBtn: "Route vorlesen",
    stopReadBtn: "Stopp",
    distanceLabel: "Entfernung",
    durationLabel: "Dauer (Rollstuhl/Zu Fuß)",
    smoothSurfaceLabel: "Glatter Belag",
    detourSuccess: "Aktive Hindernisse erfolgreich umgangen",
    stepsHeading: "Wegbeschreibung (Abschnitte)",
    smoothTag: "Glatt / Asphalt",
    cobbleTag: "Kopfsteinpflaster",
    minUnit: "Min.",
  },
  ar: {
    title: "توجيه مسار ميسّر بين نقطتين (A → B)",
    subtitle:
      "يحسب أأمن مسار مشي في ترير مع تجنّب العوائق النشطة والشوارع المرصوفة بالحصى تلقائياً.",
    fromLabel: "نقطة البداية (A)",
    toLabel: "الوجهة (B)",
    swapLabel: "تبديل البداية والوجهة",
    avoidCobblestones: "تجنّب الشوارع المرصوفة بالحصى",
    avoidBarriers: "تجنّب العوائق والحفريات النشطة",
    calculateBtn: "حساب المسار الميسّر",
    clearBtn: "إغلاق المسار",
    readRouteBtn: "قراءة المسار صوتياً",
    stopReadBtn: "إيقاف",
    distanceLabel: "المسافة",
    durationLabel: "المدة التقديرية",
    smoothSurfaceLabel: "نسبة الطريق الأملس",
    detourSuccess: "تم الالتفاف وتجنّب العوائق النشطة بنجاح",
    stepsHeading: "تفاصيل الشوارع على المسار",
    smoothTag: "أملس / إسفلت",
    cobbleTag: "حصى قديم",
    minUnit: "دقيقة",
  },
  en: {
    title: "Barrier-Free Route Planner (A → B)",
    subtitle:
      "Calculates the safest walking/wheelchair route across Trier, avoiding active barriers and rough cobblestones.",
    fromLabel: "Start (A)",
    toLabel: "Destination (B)",
    swapLabel: "Swap Start & Destination",
    avoidCobblestones: "Avoid cobblestones",
    avoidBarriers: "Avoid active barriers",
    calculateBtn: "Calculate Accessible Route",
    clearBtn: "Clear route",
    readRouteBtn: "Read route aloud",
    stopReadBtn: "Stop",
    distanceLabel: "Distance",
    durationLabel: "Estimated time",
    smoothSurfaceLabel: "Smooth pavement",
    detourSuccess: "Successfully routed around active barriers",
    stepsHeading: "Turn-by-Turn Street Segments",
    smoothTag: "Smooth / Asphalt",
    cobbleTag: "Cobblestone",
    minUnit: "min",
  },
  uk: {
    title: "Безбар'єрний маршрут (A → B)",
    subtitle:
      "Розраховує найбезпечніший маршрут по Тріру в обхід активних перешкод і старовинної бруківки.",
    fromLabel: "Початок (A)",
    toLabel: "Призначення (B)",
    swapLabel: "Поміняти місцями",
    avoidCobblestones: "Уникати бруківки",
    avoidBarriers: "Оминати активні перешкоди",
    calculateBtn: "Побудувати маршрут",
    clearBtn: "Очистити маршрут",
    readRouteBtn: "Озвучити маршрут",
    stopReadBtn: "Стоп",
    distanceLabel: "Відстань",
    durationLabel: "Орієнтовний час",
    smoothSurfaceLabel: "Рівне покриття",
    detourSuccess: "Активні перешкоди успішно обійдено",
    stepsHeading: "Ділянки маршруту",
    smoothTag: "Рівний асфальт",
    cobbleTag: "Бруківка",
    minUnit: "хв",
  },
};
