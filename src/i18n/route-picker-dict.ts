import type { Locale } from "./types";

export interface RoutePickerCopy {
  myLocationBtn: string;
  myLocationLabel: string;
  gpsLoading: string;
  gpsDenied: string;
  gpsUnsupported: string;
  pickOnMapBtn: string;
  pickOnMapCancel: string;
  pickOnMapActiveFrom: string;
  pickOnMapActiveTo: string;
  mapPointLabel: string;
  addressSearchToggle: string;
  addressSearchLabelFrom: string;
  addressSearchLabelTo: string;
  addressSearchPlaceholder: string;
  addressSearchBtn: string;
  addressSearching: string;
  addressNoResults: string;
  nominatimAttribution: string;
  osmSearchLabel: string;
  osmSearchPlaceholder: string;
  setAsStart: string;
  setAsDest: string;
  selectedEndpointPrefix: string;
  customPointGroup: string;
}

export const ROUTE_PICKER_COPY: Record<Locale, RoutePickerCopy> = {
  de: {
    myLocationBtn: "Mein Standort",
    myLocationLabel: "Mein Standort (GPS)",
    gpsLoading: "Standort wird ermittelt...",
    gpsDenied: "Standortfreigabe wurde abgelehnt oder ist nicht verfügbar.",
    gpsUnsupported: "Standortermittlung wird von diesem Browser nicht unterstützt.",
    pickOnMapBtn: "Auf Karte wählen",
    pickOnMapCancel: "Kartenwahl abbrechen",
    pickOnMapActiveFrom:
      "Tippen oder klicken Sie auf einen beliebigen Punkt auf der Karte, um Start (A) zu setzen.",
    pickOnMapActiveTo:
      "Tippen oder klicken Sie auf einen beliebigen Punkt auf der Karte, um Ziel (B) zu setzen.",
    mapPointLabel: "Kartenpunkt",
    addressSearchToggle: "Adresse suchen",
    addressSearchLabelFrom: "Start-Adresse oder Ort in Trier suchen (Tastatur-Alternative)",
    addressSearchLabelTo: "Ziel-Adresse oder Ort in Trier suchen (Tastatur-Alternative)",
    addressSearchPlaceholder: "z. B. Simeonstraße 10, Röntgenstraße 19...",
    addressSearchBtn: "Suchen",
    addressSearching: "Suche läuft (max. 1 Anfrage/Sek.)...",
    addressNoResults: "Keine passende Adresse in Trier gefunden.",
    nominatimAttribution: "Adresssuche: © OpenStreetMap-Mitwirkende via Nominatim (ODbL)",
    osmSearchLabel: "OSM-Orte filtern",
    osmSearchPlaceholder: "OSM-Ort filtern (z. B. Apotheke, Café, Bäckerei)...",
    setAsStart: "Als Start (A)",
    setAsDest: "Als Ziel (B)",
    selectedEndpointPrefix: "Gewählt",
    customPointGroup: "Eigener Punkt / GPS / Adresse",
  },
  en: {
    myLocationBtn: "My Location",
    myLocationLabel: "My Location (GPS)",
    gpsLoading: "Locating your position...",
    gpsDenied: "Location permission was denied or is unavailable.",
    gpsUnsupported: "Geolocation is not supported by this browser.",
    pickOnMapBtn: "Pick on map",
    pickOnMapCancel: "Cancel map pick",
    pickOnMapActiveFrom:
      "Click or tap anywhere on the map to set Start (A).",
    pickOnMapActiveTo:
      "Click or tap anywhere on the map to set Destination (B).",
    mapPointLabel: "Map point",
    addressSearchToggle: "Search address",
    addressSearchLabelFrom: "Search start address or place in Trier (keyboard alternative)",
    addressSearchLabelTo: "Search destination address or place in Trier (keyboard alternative)",
    addressSearchPlaceholder: "e.g., Simeonstraße 10, Röntgenstraße 19...",
    addressSearchBtn: "Search",
    addressSearching: "Searching (max 1 request/sec)...",
    addressNoResults: "No matching address found in Trier.",
    nominatimAttribution: "Address search: © OpenStreetMap contributors via Nominatim (ODbL)",
    osmSearchLabel: "Filter OSM places",
    osmSearchPlaceholder: "Filter OSM places (e.g., Pharmacy, Café)...",
    setAsStart: "Set as Start (A)",
    setAsDest: "Set as Destination (B)",
    selectedEndpointPrefix: "Selected",
    customPointGroup: "Custom point / GPS / Address",
  },
  ar: {
    myLocationBtn: "موقعي الحالي",
    myLocationLabel: "موقعي الحالي (GPS)",
    gpsLoading: "جارٍ تحديد موقعك...",
    gpsDenied: "تم رفض إذن الموقع أو تعذّر الوصول إليه.",
    gpsUnsupported: "تحديد الموقع غير مدعوم في هذا المتصفح.",
    pickOnMapBtn: "اختر على الخريطة",
    pickOnMapCancel: "إلغاء الاختيار",
    pickOnMapActiveFrom:
      "انقر أو المس أي نقطة على الخريطة لتعيين نقطة البداية (A).",
    pickOnMapActiveTo:
      "انقر أو المس أي نقطة على الخريطة لتعيين الوجهة (B).",
    mapPointLabel: "نقطة على الخريطة",
    addressSearchToggle: "بحث عن عنوان",
    addressSearchLabelFrom: "ابحث عن عنوان البداية في ترير (بديل لوحة المفاتيح)",
    addressSearchLabelTo: "ابحث عن عنوان الوجهة في ترير (بديل لوحة المفاتيح)",
    addressSearchPlaceholder: "مثلاً: Simeonstraße 10, Röntgenstraße 19...",
    addressSearchBtn: "بحث",
    addressSearching: "جارٍ البحث (حد أقصى طلب واحد/ثانية)...",
    addressNoResults: "لم يُعثر على عنوان مطابق في ترير.",
    nominatimAttribution: "البحث عن العناوين: © مساهمو OpenStreetMap عبر Nominatim (ODbL)",
    osmSearchLabel: "تصفية أماكن OSM",
    osmSearchPlaceholder: "ابحث ضمن أماكن OSM (صيدلية، مقهى...)...",
    setAsStart: "تعيين كبداية (A)",
    setAsDest: "تعيين كوجهة (B)",
    selectedEndpointPrefix: "المحدد",
    customPointGroup: "نقطة مخصصة / GPS / عنوان",
  },
  uk: {
    myLocationBtn: "Моє місце",
    myLocationLabel: "Моє місце (GPS)",
    gpsLoading: "Визначення місцезнаходження...",
    gpsDenied: "Доступ до геолокації відхилено або недоступний.",
    gpsUnsupported: "Геолокація не підтримується цим браузером.",
    pickOnMapBtn: "Обрати на карті",
    pickOnMapCancel: "Скасувати вибір",
    pickOnMapActiveFrom:
      "Натисніть будь-яку точку на карті, щоб встановити Старт (A).",
    pickOnMapActiveTo:
      "Натисніть будь-яку точку на карті, щоб встановити Фініш (B).",
    mapPointLabel: "Точка на карті",
    addressSearchToggle: "Пошук адреси",
    addressSearchLabelFrom: "Пошук адреси старту в Трірі (альтернатива з клавіатури)",
    addressSearchLabelTo: "Пошук адреси призначення в Трірі (альтернатива з клавіатури)",
    addressSearchPlaceholder: "напр., Simeonstraße 10, Röntgenstraße 19...",
    addressSearchBtn: "Шукати",
    addressSearching: "Пошук (макс. 1 запит/сек)...",
    addressNoResults: "Відповідну адресу в Трірі не знайдено.",
    nominatimAttribution: "Пошук адрес: © учасники OpenStreetMap через Nominatim (ODbL)",
    osmSearchLabel: "Фільтр місць OSM",
    osmSearchPlaceholder: "Фільтр місць OSM (аптека, кафе...)...",
    setAsStart: "Як Старт (A)",
    setAsDest: "Як Фініш (B)",
    selectedEndpointPrefix: "Обрано",
    customPointGroup: "Власна точка / GPS / Адреса",
  },
};
