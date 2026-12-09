import type { Locale } from "./types";

export interface RealPhotoCopy {
  tabRealPhoto: string;
  tabSchematic3d: string;
  schematicNotice: string;
  loadingPhoto: string;
  noPhotoFallback: string;
  openStreetView360: string;
  openMapillary360: string;
  streetViewHint: string;
  sourceWikiLink: string;
}

export const REAL_PHOTO_COPY: Record<Locale, RealPhotoCopy> = {
  de: {
    tabRealPhoto: "Echtes Foto & 360°-Straße",
    tabSchematic3d: "Schematisches 3D-Modell",
    schematicNotice:
      "Hinweis: Dies ist ein schematisches 3D-Orientierungsmodell (kein fotorealistischer Scan). Für den echten Eindruck vor Ort nutzen Sie „Echtes Foto & 360°-Straße“.",
    loadingPhoto: "Echtes Foto wird von Wikimedia Commons geladen...",
    noPhotoFallback:
      "Für diesen Ort liegt noch kein Wikimedia-Foto vor – nutzen Sie die 360°-Straßenansicht unten für den direkten Blick vor Ort.",
    openStreetView360: "Echte 360°-Straßenansicht öffnen (Street View)",
    openMapillary360: "Open-Source 360°-Bilder (Mapillary)",
    streetViewHint:
      "Öffnet die reale Straßenansicht direkt an den Koordinaten des Eingangs, um Stufen, Rampe und Belag real zu prüfen.",
    sourceWikiLink: "Quelle & Lizenz auf Wikipedia ansehen",
  },
  en: {
    tabRealPhoto: "Real Photo & 360° Street",
    tabSchematic3d: "Schematic 3D Model",
    schematicNotice:
      "Note: This is a schematic 3D orientation model (not a photorealistic scan). Use “Real Photo & 360° Street” to inspect the actual site.",
    loadingPhoto: "Loading real photograph from Wikimedia Commons...",
    noPhotoFallback:
      "No Wikimedia photograph is available for this place yet — use the 360° street-level view below to inspect the real entrance.",
    openStreetView360: "Open Real 360° Street View",
    openMapillary360: "Open-Source 360° Photos (Mapillary)",
    streetViewHint:
      "Opens real street-level imagery at the exact entrance coordinates to inspect steps, ramps, and pavement.",
    sourceWikiLink: "View source & license on Wikipedia",
  },
  ar: {
    tabRealPhoto: "صورة حقيقية وشارع 360°",
    tabSchematic3d: "نموذج تخطيطي 3D",
    schematicNotice:
      "ملاحظة: هذا نموذج تخطيطي ثلاثي الأبعاد للتوضيح (وليس مسحاً فوتوغرافياً). لرؤية المكان الحقيقي على الطبيعة استخدم تبويب «صورة حقيقية وشارع 360°».",
    loadingPhoto: "جارٍ تحميل الصورة الحقيقية من Wikimedia Commons...",
    noPhotoFallback:
      "لا تتوفر صورة Wikimedia لهذا المكان بعد — استخدم جولة الشارع الحقيقية 360° أدناه لرؤية المدخل على الطبيعة.",
    openStreetView360: "فتح جولة الشارع الحقيقية 360° (Street View)",
    openMapillary360: "صور الشارع المفتوحة 360° (Mapillary)",
    streetViewHint:
      "يفتح المنظر الحقيقي من الرصيف مباشرةً أمام المدخل لمعاينة الدرج والمنحدر والأرضية على الواقع.",
    sourceWikiLink: "المصدر والرخصة على ويكيبيديا",
  },
  uk: {
    tabRealPhoto: "Реальне фото та 360° вулиця",
    tabSchematic3d: "Схематична 3D-модель",
    schematicNotice:
      "Примітка: це схематична 3D-модель для орієнтації (не фотореалістичне сканування). Для реального вигляду відкрийте «Реальне фото та 360° вулиця».",
    loadingPhoto: "Завантаження реального фото з Wikimedia Commons...",
    noPhotoFallback:
      "Для цього місця ще немає фото Wikimedia — скористайтеся панорамою вулиці 360° нижче.",
    openStreetView360: "Відкрити реальну панораму 360° (Street View)",
    openMapillary360: "Відкриті 360°-фото вулиці (Mapillary)",
    streetViewHint:
      "Відкриває реальний вигляд вулиці точно біля входу, щоб перевірити сходи, пандус і покриття.",
    sourceWikiLink: "Джерело та ліцензія у Вікіпедії",
  },
};
