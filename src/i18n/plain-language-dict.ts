import type { Locale } from "./types";

export interface PlainLanguageCopy {
  togglePlainLabel: string;
  toggleCalmLabel: string;
  activeBanner: string;
  calmActiveBanner: string;
  homeHeading: string;
  homeSubheading: string;
  homeSearchHint: string;
  routeHint: string;
  assistiveHeading: string;
  assistiveSubheading: string;
  reportHeading: string;
  reportSubheading: string;
  undoBtn: string;
  dismissBtn: string;
  confirmedPhraseDeleted: string;
  confirmedTranscriptDeleted: string;
  confirmedNeedsReset: string;
  confirmedBarrierResolved: string;
  confirmedBarrierReopened: string;
  restoredNotice: string;
}

export const PLAIN_LANGUAGE_COPY: Record<Locale, PlainLanguageCopy> = {
  de: {
    togglePlainLabel: "Einfache Sprache",
    toggleCalmLabel: "Ruhiger Modus",
    activeBanner: "Einfache Sprache ist aktiv. Texte sind kürzer und leichter verständlich.",
    calmActiveBanner: "Ruhiger Modus ist aktiv: größere Buttons, weniger Elemente, keine automatische Bewegung.",
    homeHeading: "Barrierefreie Orte in Trier finden",
    homeSubheading:
      "Suchen Sie einen Ort. Sehen Sie sofort, ob es eine Rampe, einen Aufzug oder ein barrierefreies WC gibt.",
    homeSearchHint: "Tippen Sie einen Ortsnamen ein oder wählen Sie einen Filter.",
    routeHint: "Wählen Sie Start und Ziel. Die App sucht einen Weg ohne Stufen.",
    assistiveHeading: "Hilfe für Sehen, Hören und Sprechen",
    assistiveSubheading:
      "Wählen Sie eine Hilfe: Fotos vorlesen, gesprochene Sprache als Text sehen oder Sätze vorlesen lassen.",
    reportHeading: "Hindernis oder Ort melden",
    reportSubheading:
      "Ist ein Aufzug kaputt oder ein Weg gesperrt? Schreiben Sie es hier kurz auf.",
    undoBtn: "Rückgängig",
    dismissBtn: "Schließen",
    confirmedPhraseDeleted: "Eigener Satz wurde gelöscht.",
    confirmedTranscriptDeleted: "Gespeichertes Transkript wurde gelöscht.",
    confirmedNeedsReset: "Alle persönlichen Einstellungen wurden zurückgesetzt.",
    confirmedBarrierResolved: "Hindernis wurde als behoben markiert.",
    confirmedBarrierReopened: "Hindernis wurde wieder als aktiv markiert.",
    restoredNotice: "Änderung wurde rückgängig gemacht.",
  },
  en: {
    togglePlainLabel: "Plain Language",
    toggleCalmLabel: "Calm Mode",
    activeBanner: "Plain language is on. Texts are shorter and easier to read.",
    calmActiveBanner: "Calm mode is on: bigger buttons, fewer elements, no auto-moving content.",
    homeHeading: "Find accessible places in Trier",
    homeSubheading:
      "Search for a place. See right away if it has a ramp, elevator, or accessible toilet.",
    homeSearchHint: "Type a place name or tap a filter button.",
    routeHint: "Pick start and destination. The app finds a step-free route.",
    assistiveHeading: "Help for seeing, hearing, and speaking",
    assistiveSubheading:
      "Choose a tool: read photos aloud, see speech as big text, or tap cards to speak.",
    reportHeading: "Report a barrier or place",
    reportSubheading:
      "Is an elevator broken or a path blocked? Write a short note here.",
    undoBtn: "Undo",
    dismissBtn: "Dismiss",
    confirmedPhraseDeleted: "Custom phrase was deleted.",
    confirmedTranscriptDeleted: "Saved transcript was deleted.",
    confirmedNeedsReset: "All personal settings were reset.",
    confirmedBarrierResolved: "Barrier was marked as resolved.",
    confirmedBarrierReopened: "Barrier was marked as active again.",
    restoredNotice: "Action was undone.",
  },
  ar: {
    togglePlainLabel: "لغة مبسّطة",
    toggleCalmLabel: "الوضع الهادئ",
    activeBanner: "اللغة المبسّطة مفعّلة. النصوص أقصر وأسهل للقراءة.",
    calmActiveBanner: "الوضع الهادئ مفعّل: أزرار أكبر، عناصر أقل، وبدون حركة تلقائية.",
    homeHeading: "ابحث عن أماكن ميسّرة في ترير",
    homeSubheading:
      "ابحث عن أي مكان. شاهد فوراً هل يوجد منحدر أو مصعد أو دورة مياه ميسّرة.",
    homeSearchHint: "اكتب اسم المكان أو اختر زر تصفية.",
    routeHint: "اختر نقطة البداية والوجهة. التطبيق يبحث عن طريق بدون درج.",
    assistiveHeading: "مساعدة للبصر والسمع والنطق",
    assistiveSubheading:
      "اختر أداة: قراءة الصور بالصوت، عرض الكلام كنص كبير، أو الضغط على بطاقات للنطق.",
    reportHeading: "الإبلاغ عن عائق أو مكان",
    reportSubheading:
      "هل هناك مصعد معطّل أو رصيف مغلق؟ اكتب ملاحظة قصيرة هنا.",
    undoBtn: "تراجع",
    dismissBtn: "إغلاق",
    confirmedPhraseDeleted: "تم حذف العبارة الخاصة.",
    confirmedTranscriptDeleted: "تم حذف النص المحفوظ.",
    confirmedNeedsReset: "تمت إعادة ضبط الإعدادات الشخصية.",
    confirmedBarrierResolved: "تم تحديد العائق كمحلول.",
    confirmedBarrierReopened: "تمت إعادة فتح العائق كنشط.",
    restoredNotice: "تم التراجع عن الإجراء.",
  },
  uk: {
    togglePlainLabel: "Проста мова",
    toggleCalmLabel: "Спокійний режим",
    activeBanner: "Проста мова увімкнена. Тексти коротші та зрозуміліші.",
    calmActiveBanner: "Спокійний режим увімкнено: більші кнопки, менше елементів, без авторуху.",
    homeHeading: "Знайти доступні місця в Трірі",
    homeSubheading:
      "Знайдіть потрібне місце. Одразу видно, чи є пандус, ліфт або доступний туалет.",
    homeSearchHint: "Введіть назву місця або оберіть фільтр.",
    routeHint: "Оберіть старт і фініш. Застосунок знайде шлях без сходинок.",
    assistiveHeading: "Допомога для зору, слуху та мовлення",
    assistiveSubheading:
      "Оберіть інструмент: озвучити фото, читати живі субтитри або натискати картки для озвучення.",
    reportHeading: "Повідомити про перешкоду чи місце",
    reportSubheading:
      "Ліфт не працює чи прохід перекрито? Напишіть коротко тут.",
    undoBtn: "Скасувати",
    dismissBtn: "Закрити",
    confirmedPhraseDeleted: "Власну фразу видалено.",
    confirmedTranscriptDeleted: "Збережену стенограму видалено.",
    confirmedNeedsReset: "Особисті налаштування скинуто.",
    confirmedBarrierResolved: "Перешкоду позначено як усунену.",
    confirmedBarrierReopened: "Перешкоду знову позначено як активну.",
    restoredNotice: "Дію скасовано.",
  },
};
