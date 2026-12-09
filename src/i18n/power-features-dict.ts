import type { Locale } from "./types";

export interface PowerFeaturesCopy {
  liveGpsStart: string;
  liveGpsStop: string;
  liveGpsActive: string;
  liveGpsNextIn: string;
  liveGpsArrived: string;
  liveGpsUnavailable: string;
  shareRouteBtn: string;
  shareCopiedNotice: string;
  printRouteBtn: string;
  osmNoteBtn: string;
  osmNoteHint: string;
  dayModeBtn: string;
  duskModeBtn: string;
  transitCardTitle: string;
  transitLiveOk: string;
  transitLiveBroken: string;
  transitUnconfiguredNote: string;
  transitDbLink: string;
  transitVrtLink: string;
}

export const POWER_FEATURES_COPY: Record<Locale, PowerFeaturesCopy> = {
  de: {
    liveGpsStart: "Live-GPS-Navigation starten",
    liveGpsStop: "Live-GPS stoppen",
    liveGpsActive: "Live-GPS aktiv – Schritte wechseln automatisch unterwegs",
    liveGpsNextIn: "Nächster Schritt in ca.",
    liveGpsArrived: "Ziel erreicht!",
    liveGpsUnavailable: "GPS-Tracking wird vom Browser nicht unterstützt oder wurde abgelehnt.",
    shareRouteBtn: "Route teilen (Link)",
    shareCopiedNotice: "Routen-Link wurde in die Zwischenablage kopiert.",
    printRouteBtn: "Route drucken / PDF",
    osmNoteBtn: "Als OpenStreetMap-Hinweis melden",
    osmNoteHint: "Öffnet OpenStreetMap direkt an dieser Position, um die Info offen beizutragen.",
    dayModeBtn: "Tag",
    duskModeBtn: "Dämmerung",
    transitCardTitle: "ÖPNV & Aufzug-Status (Trier Hbf / VRT)",
    transitLiveOk: "Aufzug in Betrieb (DB FaSta Live)",
    transitLiveBroken: "Störung gemeldet (DB FaSta Live)",
    transitUnconfiguredNote:
      "Direkter DB-FaSta-API-Schlüssel ist auf diesem Server nicht hinterlegt – prüfen Sie den tagesaktuellen Aufzug-Status direkt bei der Deutschen Bahn oder dem VRT:",
    transitDbLink: "Trier Hbf Aufzüge (bahnhof.de)",
    transitVrtLink: "VRT Trier Barrierefreiheit (Bus & Bahn)",
  },
  en: {
    liveGpsStart: "Start Live GPS Navigation",
    liveGpsStop: "Stop Live GPS",
    liveGpsActive: "Live GPS active — steps advance automatically as you walk",
    liveGpsNextIn: "Next step in approx.",
    liveGpsArrived: "Destination reached!",
    liveGpsUnavailable: "Live GPS tracking is unavailable or permission was denied.",
    shareRouteBtn: "Share route (link)",
    shareCopiedNotice: "Route link copied to clipboard.",
    printRouteBtn: "Print / Save PDF",
    osmNoteBtn: "Report as OpenStreetMap Note",
    osmNoteHint: "Opens OpenStreetMap at this exact location so everyone benefits.",
    dayModeBtn: "Day",
    duskModeBtn: "Dusk",
    transitCardTitle: "Public Transit & Elevator Status (Trier Hbf / VRT)",
    transitLiveOk: "Elevator active (DB FaSta Live)",
    transitLiveBroken: "Outage reported (DB FaSta Live)",
    transitUnconfiguredNote:
      "No DB FaSta API key is configured on this server — check official live elevator and bus accessibility status directly:",
    transitDbLink: "Trier Hbf Elevators (bahnhof.de)",
    transitVrtLink: "VRT Trier Accessibility (Bus & Rail)",
  },
  ar: {
    liveGpsStart: "بدء الملاحة الحية (GPS)",
    liveGpsStop: "إيقاف الملاحة الحية",
    liveGpsActive: "الملاحة الحية نشطة — تنتقل الخطوات تلقائياً أثناء المشي",
    liveGpsNextIn: "الخطوة التالية بعد حوالي",
    liveGpsArrived: "وصلت إلى الوجهة!",
    liveGpsUnavailable: "تعذّر تشغيل تتبع GPS أو تم رفض الإذن.",
    shareRouteBtn: "مشاركة المسار (رابط)",
    shareCopiedNotice: "تم نسخ رابط المسار إلى الحافظة.",
    printRouteBtn: "طباعة المسار / PDF",
    osmNoteBtn: "الإبلاغ كملاحظة في OpenStreetMap",
    osmNoteHint: "يفتح خريطة OpenStreetMap عند هذا الموقع لمساهمة مجتمعية مفتوحة.",
    dayModeBtn: "نهار",
    duskModeBtn: "مساء / غسق",
    transitCardTitle: "المواصلات وحالة المصاعد (محطة ترير / VRT)",
    transitLiveOk: "المصعد يعمل (بيانات DB الحية)",
    transitLiveBroken: "عطل مُبلّغ عنه (بيانات DB الحية)",
    transitUnconfiguredNote:
      "مفتاح DB FaSta غير مضاف على هذا الخادم — يمكنك التحقق مباشرةً من حالة المصاعد والحافلات من الروابط الرسمية:",
    transitDbLink: "حالة مصاعد محطة ترير (bahnhof.de)",
    transitVrtLink: "مواصلات ترير الميسّرة (VRT)",
  },
  uk: {
    liveGpsStart: "Запустити Live GPS-навігацію",
    liveGpsStop: "Зупинити Live GPS",
    liveGpsActive: "Live GPS активний — кроки перемикаються автоматично під час руху",
    liveGpsNextIn: "Наступний крок приблизно через",
    liveGpsArrived: "Пункт призначення досягнуто!",
    liveGpsUnavailable: "GPS-відстеження недоступне або доступ відхилено.",
    shareRouteBtn: "Поділитися маршрутом",
    shareCopiedNotice: "Посилання на маршрут скопійовано.",
    printRouteBtn: "Друк / Зберегти PDF",
    osmNoteBtn: "Повідомити як нотатку OpenStreetMap",
    osmNoteHint: "Відкриває OpenStreetMap у цій точці для відкритого внеску.",
    dayModeBtn: "День",
    duskModeBtn: "Сутінки",
    transitCardTitle: "Громадський транспорт і ліфти (Trier Hbf / VRT)",
    transitLiveOk: "Ліфт працює (DB FaSta Live)",
    transitLiveBroken: "Повідомлено про несправність (DB FaSta Live)",
    transitUnconfiguredNote:
      "Ключ DB FaSta API не налаштовано на сервері — перевіряйте актуальний стан ліфтів та автобусів на офіційних сторінках:",
    transitDbLink: "Ліфти Trier Hbf (bahnhof.de)",
    transitVrtLink: "Доступність VRT Трір (автобуси й поїзди)",
  },
};
