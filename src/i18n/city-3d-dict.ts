import type { Locale } from "./types";

export interface City3DCopy {
  tabLabel: string;
  title: string;
  subtitle: string;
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
}

export const CITY_3D_COPY: Record<Locale, City3DCopy> = {
  de: {
    tabLabel: "3D-Stadt & Audio",
    title: "3D-Stadtmodell Trier mit Straßennetz, Auslastung & Audio-Guide",
    subtitle:
      "Erkunden Sie Trier mit realistischen Straßen, Live-Auslastung (Besucheraufkommen), GPS-Tracking und automatischer Sprachführung.",
    startTour: "Audio-Rundgang starten",
    pauseTour: "Rundgang pausieren",
    startGps: "Live-GPS starten",
    stopGps: "GPS stoppen",
    audioOn: "Sprachführung: AN",
    audioOff: "Sprachführung: AUS",
    followCam: "Kamera folgt",
    crowdLayerOn: "Auslastung: AN",
    crowdLayerOff: "Auslastung: AUS",
    gpsTrackingActive: "Live-GPS aktiv – Ihr Standort wird in 3D verfolgt",
    gpsOutsideTrier:
      "Ihr GPS liegt außerhalb von Trier – nutzen Sie den virtuellen 3D-Rundgang zum Testen.",
    gpsUnavailable: "GPS wird vom Browser nicht unterstützt oder wurde abgelehnt.",
    tourRunning: "Geführter 3D-Rundgang aktiv",
    approachingPrefix: "In Ihrer Nähe:",
    barrierWarningPrefix: "Achtung Hindernis voraus:",
    openDetails: "3D-Eingang öffnen",
    moselLabel: "Mosel",
    metersAway: "m entfernt",
    crowdPanelTitle: "Live-Auslastung & Besucheraufkommen in Trier",
    crowdPanelSubtitle:
      "Prüfen Sie vorab, wie voll Orte und Gassen sind, oder melden Sie die aktuelle Auslastung mit einem Tipp.",
    crowdLow: "Ruhig",
    crowdMedium: "Mittel",
    crowdHigh: "Stark besucht",
    crowdUpdatePrompt: "Aktuell melden:",
    crowdSpokenPrefix: "Aktuelle Auslastung:",
  },
  ar: {
    tabLabel: "خريطة 3D وجولة صوتية",
    title: "خريطة ترير ثلاثية الأبعاد مع الشوارع، قياس الزحمة والشرح الصوتي",
    subtitle:
      "تجوّل في شوارع ترير ثلاثية الأبعاد، راقب مدى الزحمة الحية في كل موقع، وفعّل تتبع GPS أو الجولة الصوتية التلقائية.",
    startTour: "بدء الجولة الصوتية",
    pauseTour: "إيقاف الجولة مؤقتاً",
    startGps: "تتبع موقعي (GPS)",
    stopGps: "إيقاف GPS",
    audioOn: "الشرح الصوتي: مفعّل",
    audioOff: "الشرح الصوتي: صامت",
    followCam: "تتبّع الكاميرا",
    crowdLayerOn: "طبقة الزحمة: ظاهرة",
    crowdLayerOff: "طبقة الزحمة: مخفية",
    gpsTrackingActive: "تتبع GPS الحي نشط – يتم عرض موقعك على خريطة 3D",
    gpsOutsideTrier:
      "موقعك الحالي خارج حدود ترير — يمكنك تجربة الجولة الافتراضية ثلاثية الأبعاد مباشرةً.",
    gpsUnavailable: "تعذّر الوصول إلى GPS أو تم رفض الإذن.",
    tourRunning: "جولة المشي ثلاثية الأبعاد قيد التشغيل",
    approachingPrefix: "تقترب الآن من:",
    barrierWarningPrefix: "تحذير عائق أمامك:",
    openDetails: "فتح مدخل 3D",
    moselLabel: "نهر الموزيل",
    metersAway: "متر",
    crowdPanelTitle: "قياس مدى الزحمة الحي في معالم ترير",
    crowdPanelSubtitle:
      "تعرّف على مستوى الازدحام قبل خروجك (مهم للكراسي المتحركة والمكفوفين)، ويمكنك تحديث الحالة بنقرة واحدة.",
    crowdLow: "هادئ",
    crowdMedium: "متوسط",
    crowdHigh: "مزدحم",
    crowdUpdatePrompt: "تحديث الحالة:",
    crowdSpokenPrefix: "حالة الازدحام الحالية:",
  },
  en: {
    tabLabel: "3D City & Audio",
    title: "3D City Map of Trier with Streets, Live Crowd Meter & Audio Guide",
    subtitle:
      "Explore Trier with realistic avenues, live crowd density heatmaps, GPS tracking, and automatic accessibility voice narration.",
    startTour: "Start Audio Tour",
    pauseTour: "Pause Tour",
    startGps: "Start Live GPS",
    stopGps: "Stop GPS",
    audioOn: "Voice Guide: ON",
    audioOff: "Voice Guide: OFF",
    followCam: "Follow Camera",
    crowdLayerOn: "Crowd Layer: ON",
    crowdLayerOff: "Crowd Layer: OFF",
    gpsTrackingActive: "Live GPS active – tracking your position in 3D",
    gpsOutsideTrier:
      "Your GPS is outside Trier — start the virtual 3D walking tour to experience live narration.",
    gpsUnavailable: "GPS geolocation is unavailable or permission was denied.",
    tourRunning: "Guided 3D walking tour active",
    approachingPrefix: "Approaching:",
    barrierWarningPrefix: "Warning, barrier ahead:",
    openDetails: "Open 3D Entrance",
    moselLabel: "Moselle River",
    metersAway: "m away",
    crowdPanelTitle: "Live Crowd & Congestion Meter in Trier",
    crowdPanelSubtitle:
      "Check how busy plazas and offices are before heading out, or tap to update current crowd levels.",
    crowdLow: "Quiet",
    crowdMedium: "Moderate",
    crowdHigh: "Crowded",
    crowdUpdatePrompt: "Report now:",
    crowdSpokenPrefix: "Current crowd level:",
  },
  uk: {
    tabLabel: "3D-місто й аудіо",
    title: "3D-карта Тріра з вулицями, рівнем завантаженості та аудіогідом",
    subtitle:
      "Досліджуйте Трір у 3D із вулицями, тепловою картою скупчення людей, GPS-відстеженням та автоматичним голосовим супроводом.",
    startTour: "Почати аудіотур",
    pauseTour: "Пауза туру",
    startGps: "Увімкнути GPS",
    stopGps: "Вимкнути GPS",
    audioOn: "Голосовий гід: УВІМК",
    audioOff: "Голосовий гід: ВИМК",
    followCam: "Слідкувати камерою",
    crowdLayerOn: "Завантаженість: УВІМК",
    crowdLayerOff: "Завантаженість: ВИМК",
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
    crowdPanelTitle: "Рівень завантаженості локацій у Трірі",
    crowdPanelSubtitle:
      "Перевіряйте скупчення людей перед виходом або оновлюйте поточний стан одним натисканням.",
    crowdLow: "Спокійно",
    crowdMedium: "Помірно",
    crowdHigh: "Багатолюдно",
    crowdUpdatePrompt: "Оновити стан:",
    crowdSpokenPrefix: "Поточна завантаженість:",
  },
};
