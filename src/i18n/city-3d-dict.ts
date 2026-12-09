import type { Locale } from "./types";

export interface City3DCopy {
  tabLabel: string;
  title: string;
  subtitle: string;
  osmModelBadge: string;
  startTour: string;
  pauseTour: string;
  startGps: string;
  stopGps: string;
  audioOn: string;
  audioOff: string;
  followCam: string;
  crowdLayerOn: string;
  crowdLayerOff: string;
  gpsTrackingActive: string;
  gpsOutsideTrier: string;
  gpsUnavailable: string;
  tourRunning: string;
  approachingPrefix: string;
  barrierWarningPrefix: string;
  openDetails: string;
  moselLabel: string;
  metersAway: string;
  crowdPanelTitle: string;
  crowdPanelSubtitle: string;
  crowdLow: string;
  crowdMedium: string;
  crowdHigh: string;
  crowdUpdatePrompt: string;
  crowdSpokenPrefix: string;
  transcriptTitle: string;
  transcriptHint: string;
  vttDownloadLabel: string;
  visualCaptionBadge: string;
  barriersLayerOn: string;
  barriersLayerOff: string;
  buildings3dOn: string;
  buildings3dOff: string;
  loading3dMap: string;
  activeRouteBadge: string;
  planRouteCta: string;
  legendPlaces: string;
  legendHazards: string;
  legendRoute: string;
  legendCrowd: string;
  legendWalker: string;
}

export const CITY_3D_COPY: Record<Locale, City3DCopy> = {
  de: {
    tabLabel: "3D-Stadt & Audio",
    title: "3D-Stadtmodell Trier mit Auslastungs-Demo & Audio-Guide",
    subtitle:
      "3D-Stadtmodell auf Basis von OpenStreetMap-Gebäudedaten mit geschätzter Auslastung (Demo), GPS-Standort und Sprachführung.",
    osmModelBadge: "3D-Stadtmodell aus OpenStreetMap-Gebäudedaten",
    startTour: "Audio-Rundgang starten",
    pauseTour: "Rundgang pausieren",
    startGps: "GPS starten",
    stopGps: "GPS stoppen",
    audioOn: "Sprachführung: AN",
    audioOff: "Sprachführung: AUS",
    followCam: "Kamera folgt",
    crowdLayerOn: "Auslastung (Demo): AN",
    crowdLayerOff: "Auslastung (Demo): AUS",
    gpsTrackingActive: "GPS aktiv – Ihr Standort wird in der 3D-Ansicht angezeigt",
    gpsOutsideTrier:
      "Ihr GPS liegt außerhalb von Trier – nutzen Sie den virtuellen 3D-Rundgang zum Testen.",
    gpsUnavailable: "GPS wird vom Browser nicht unterstützt oder wurde abgelehnt.",
    tourRunning: "Geführter 3D-Rundgang aktiv",
    approachingPrefix: "In Ihrer Nähe:",
    barrierWarningPrefix: "Achtung Hindernis voraus:",
    openDetails: "3D-Eingang öffnen",
    moselLabel: "Mosel",
    metersAway: "m entfernt",
    crowdPanelTitle: "Geschätzte Auslastung (Beispieldaten / Demo)",
    crowdPanelSubtitle:
      "Unverbindliche Demo-Schätzung nach Tageszeit – keine Echtzeit-Sensordaten vor Ort.",
    crowdLow: "Ruhig",
    crowdMedium: "Mittel",
    crowdHigh: "Stark besucht",
    crowdUpdatePrompt: "Demo-Wert ändern:",
    crowdSpokenPrefix: "Geschätzte Auslastung:",
    transcriptTitle: "Untertitel & vollständiges Text-Transkript (WebVTT)",
    transcriptHint:
      "Alle Ansagen des Audio-Rundgangs stehen auch ohne Ton als Text-Transkript und WebVTT-Untertitel bereit.",
    vttDownloadLabel: "WebVTT-Untertitel (.vtt) öffnen",
    visualCaptionBadge: "Untertitel (visuell)",
    barriersLayerOn: "Gefahren/Hindernisse: AN",
    barriersLayerOff: "Gefahren/Hindernisse: AUS",
    buildings3dOn: "3D-Gebäude: AN",
    buildings3dOff: "3D-Gebäude: AUS",
    loading3dMap: "3D-Stadtmodell wird geladen...",
    activeRouteBadge: "Kürzeste barrierefreie Route aktiv",
    planRouteCta: "Route planen (A → B)",
    legendPlaces: "Orte (Bewertung 1–5)",
    legendHazards: "Gefahr / Hindernis",
    legendRoute: "Barrierefreie Route",
    legendCrowd: "Auslastungs-Zone",
    legendWalker: "Standort / Rundgang",
  },
  ar: {
    tabLabel: "خريطة 3D وجولة صوتية",
    title: "نموذج مدينة ترير ثلاثي الأبعاد مع تقدير الزحمة والشرح الصوتي",
    subtitle:
      "نموذج مدينة ثلاثي الأبعاد مبني من بيانات مباني OpenStreetMap مع تقدير تجريبي للزحمة، تتبع GPS والجولة الصوتية.",
    osmModelBadge: "نموذج مدينة ثلاثي الأبعاد من بيانات مباني OpenStreetMap",
    startTour: "بدء الجولة الصوتية",
    pauseTour: "إيقاف الجولة مؤقتاً",
    startGps: "تتبع موقعي (GPS)",
    stopGps: "إيقاف GPS",
    audioOn: "الشرح الصوتي: مفعّل",
    audioOff: "الشرح الصوتي: صامت",
    followCam: "تتبّع الكاميرا",
    crowdLayerOn: "طبقة الزحمة (تجريبي): ظاهرة",
    crowdLayerOff: "طبقة الزحمة (تجريبي): مخفية",
    gpsTrackingActive: "تتبع GPS نشط – يتم عرض موقعك على خريطة 3D",
    gpsOutsideTrier:
      "موقعك الحالي خارج حدود ترير — يمكنك تجربة الجولة الافتراضية ثلاثية الأبعاد مباشرةً.",
    gpsUnavailable: "تعذّر الوصول إلى GPS أو تم رفض الإذن.",
    tourRunning: "جولة المشي ثلاثية الأبعاد قيد التشغيل",
    approachingPrefix: "تقترب الآن من:",
    barrierWarningPrefix: "تحذير عائق أمامك:",
    openDetails: "فتح مدخل 3D",
    moselLabel: "نهر الموزيل",
    metersAway: "متر",
    crowdPanelTitle: "تقدير الزحمة (بيانات تجريبية / Demo)",
    crowdPanelSubtitle:
      "تقدير تجريبي غير موثّق ميدانياً (لا يعتمد على حساسات حية في الموقع).",
    crowdLow: "هادئ",
    crowdMedium: "متوسط",
    crowdHigh: "مزدحم",
    crowdUpdatePrompt: "تجربة التغيير:",
    crowdSpokenPrefix: "تقدير الازدحام:",
    transcriptTitle: "الترجمة النصية والنص الكامل للجولة الصوتية (WebVTT)",
    transcriptHint:
      "جميع إرشادات الجولة الصوتية متوفرة أيضاً كنص مكتوب كامل وملف ترجمة WebVTT دون الحاجة للصوت.",
    vttDownloadLabel: "فتح ملف الترجمة (WebVTT)",
    visualCaptionBadge: "ترجمة مرئية",
    barriersLayerOn: "المخاطر/العوائق: ظاهرة",
    barriersLayerOff: "المخاطر/العوائق: مخفية",
    buildings3dOn: "مباني 3D: مفعّلة",
    buildings3dOff: "مباني 3D: مخفية",
    loading3dMap: "جارٍ تحميل نموذج 3D...",
    activeRouteBadge: "أقصر طريق ميسّر نشط",
    planRouteCta: "تخطيط أقصر طريق (A → B)",
    legendPlaces: "الأماكن (تقييم 1–5)",
    legendHazards: "خطر / عائق نشط",
    legendRoute: "الطريق الميسّر",
    legendCrowd: "منطقة الازدحام",
    legendWalker: "الموقع / الجولة",
  },
  en: {
    tabLabel: "3D City & Audio",
    title: "3D City Model of Trier with Demo Crowd Meter & Audio Guide",
    subtitle:
      "3D city model built from OpenStreetMap building data, featuring estimated demo crowd zones, GPS positioning, and voice narration.",
    osmModelBadge: "3D city model built from OpenStreetMap building data",
    startTour: "Start Audio Tour",
    pauseTour: "Pause Tour",
    startGps: "Start GPS",
    stopGps: "Stop GPS",
    audioOn: "Voice Guide: ON",
    audioOff: "Voice Guide: OFF",
    followCam: "Follow Camera",
    crowdLayerOn: "Crowd Layer (Demo): ON",
    crowdLayerOff: "Crowd Layer (Demo): OFF",
    gpsTrackingActive: "GPS active – showing your position in 3D",
    gpsOutsideTrier:
      "Your GPS is outside Trier — start the virtual 3D walking tour to test voice narration.",
    gpsUnavailable: "GPS geolocation is unavailable or permission was denied.",
    tourRunning: "Guided 3D walking tour active",
    approachingPrefix: "Approaching:",
    barrierWarningPrefix: "Warning, barrier ahead:",
    openDetails: "Open 3D Entrance",
    moselLabel: "Moselle River",
    metersAway: "m away",
    crowdPanelTitle: "Estimated Crowd Meter (Example / Demo Data)",
    crowdPanelSubtitle:
      "Simulated time-of-day demo estimates — not verified on-site sensor data.",
    crowdLow: "Quiet",
    crowdMedium: "Moderate",
    crowdHigh: "Crowded",
    crowdUpdatePrompt: "Adjust demo value:",
    crowdSpokenPrefix: "Estimated crowd level:",
    transcriptTitle: "Captions & Full Text Transcript (WebVTT)",
    transcriptHint:
      "All audio walking tour announcements are also available without sound as a full text transcript and WebVTT captions.",
    vttDownloadLabel: "Open WebVTT captions (.vtt)",
    visualCaptionBadge: "Visual caption",
    barriersLayerOn: "Hazards/Barriers: ON",
    barriersLayerOff: "Hazards/Barriers: OFF",
    buildings3dOn: "3D Buildings: ON",
    buildings3dOff: "3D Buildings: OFF",
    loading3dMap: "Loading 3D city model...",
    activeRouteBadge: "Shortest accessible route active",
    planRouteCta: "Plan route (A → B)",
    legendPlaces: "Places (Score 1–5)",
    legendHazards: "Hazard / Barrier",
    legendRoute: "Accessible Route",
    legendCrowd: "Crowd Zone",
    legendWalker: "Position / Tour",
  },
  uk: {
    tabLabel: "3D-місто й аудіо",
    title: "3D-модель Тріра з демо-рівнем завантаженості та аудіогідом",
    subtitle:
      "3D-модель міста на основі даних будівель OpenStreetMap із демо-оцінкою завантаженості, GPS та голосовим супроводом.",
    osmModelBadge: "3D-модель міста на основі даних будівель OpenStreetMap",
    startTour: "Почати аудіотур",
    pauseTour: "Пауза туру",
    startGps: "Увімкнути GPS",
    stopGps: "Вимкнути GPS",
    audioOn: "Голосовий гід: УВІМК",
    audioOff: "Голосовий гід: ВИМК",
    followCam: "Слідкувати камерою",
    crowdLayerOn: "Завантаженість (демо): УВІМК",
    crowdLayerOff: "Завантаженість (демо): ВИМК",
    gpsTrackingActive: "GPS активний — вашу позицію видно у 3D",
    gpsOutsideTrier:
      "Ваш GPS поза межами Тріра — спробуйте віртуальний 3D-тур для тестування.",
    gpsUnavailable: "GPS недоступний або доступ заборонено.",
    tourRunning: "Віртуальний 3D-тур активний",
    approachingPrefix: "Поруч із вами:",
    barrierWarningPrefix: "Увага, попереду перешкода:",
    openDetails: "Відкрити 3D-вхід",
    moselLabel: "Річка Мозель",
    metersAway: "м",
    crowdPanelTitle: "Орієнтовна завантаженість (приклад / демо-дані)",
    crowdPanelSubtitle:
      "Орієнтовні демо-значення за часом доби — не перевірені датчиками на місці.",
    crowdLow: "Спокійно",
    crowdMedium: "Помірно",
    crowdHigh: "Багатолюдно",
    crowdUpdatePrompt: "Змінити демо-стан:",
    crowdSpokenPrefix: "Орієнтовна завантаженість:",
    transcriptTitle: "Субтитри та повна текстова стенограма (WebVTT)",
    transcriptHint:
      "Усі оголошення аудіотуру доступні без звуку у вигляді повної текстової стенограми та субтитрів WebVTT.",
    vttDownloadLabel: "Відкрити субтитри WebVTT (.vtt)",
    visualCaptionBadge: "Візуальні субтитри",
    barriersLayerOn: "Небезпеки/Перешкоди: УВІМК",
    barriersLayerOff: "Небезпеки/Перешкоди: ВИМК",
    buildings3dOn: "3D-будівлі: УВІМК",
    buildings3dOff: "3D-будівлі: ВИМК",
    loading3dMap: "Завантаження 3D-моделі...",
    activeRouteBadge: "Найкоротший доступний маршрут активний",
    planRouteCta: "Прокласти маршрут (A → B)",
    legendPlaces: "Місця (оцінка 1–5)",
    legendHazards: "Небезпека / Перешкода",
    legendRoute: "Доступний маршрут",
    legendCrowd: "Зона завантаженості",
    legendWalker: "Позиція / Тур",
  },
};
