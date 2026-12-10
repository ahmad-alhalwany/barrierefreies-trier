import type { Locale } from "./types";

export interface A11yStatementCopy {
  footerLabel: string;
  backHome: string;
  heading: string;
  statusLabel: string;
  statusValue: string;
  standardLabel: string;
  standardValue: string;
  dateLabel: string;
  dateValue: string;
  intro: string;
  implementedTitle: string;
  implementedItems: string[];
  knownIssuesTitle: string;
  knownIssuesIntro: string;
  knownIssues: string[];
  testingTitle: string;
  testingBody: string;
  feedbackTitle: string;
  feedbackBody: string;
  feedbackEmailLabel: string;
}

export const A11Y_STATEMENT_COPY: Record<Locale, A11yStatementCopy> = {
  de: {
    footerLabel: "Erklärung zur Barrierefreiheit",
    backHome: "Zurück zur Karte",
    heading: "Erklärung zur Barrierefreiheit",
    statusLabel: "Aktueller Stand der Vereinbarkeit",
    statusValue: "teilweise erfüllt",
    standardLabel: "Zielstandard",
    standardValue: "WCAG 2.2 Konformitätsstufe AA & BITV 2.0",
    dateLabel: "Stand",
    dateValue: "Stand: 10.12.2026",
    intro:
      "Das Projekt „Barrierefreies Trier“ verfolgt das Ziel, diese Web-Anwendung für möglichst viele Menschen mit Behinderungen und ältere Menschen zugänglich zu gestalten. Maßstab unserer Entwicklung sind die Web Content Accessibility Guidelines (WCAG 2.2 AA) sowie die BITV 2.0.",
    implementedTitle: "Was bereits umgesetzt wurde",
    implementedItems: [
      "Semantische Seitenstruktur (Landmarks, Überschriftenhierarchie, Sprunglinks zu Inhalt, Karte und Liste).",
      "Tastaturbedienbarkeit, sichtbare Fokus-Ringe, Escape-Schließen und Fokusrückgabe in Dialogen.",
      "Anpassung an persönliche Bedürfnisse („Meine Bedürfnisse“), Hochkontrast-Modus, Dunkelmodus, Schriftgröße bis 200 %, Einfache Sprache und Ruhiger Modus.",
      "Textalternativen für Karte (entfernungs-sortierte Ortsliste), Routen (Schritt-für-Schritt-Textliste mit Sprachführung & optionaler Vibration) und 3D-Eingänge.",
      "Live-Untertitel mit Gesprächsmodus, WebVTT-Transkript für den Audio-Rundgang, Notfall-Seite (112 / 110 / nora) sowie offline-fähige AAC-Kommunikationstafel.",
    ],
    knownIssuesTitle: "Bekannte Einschränkungen (ehrlicher Überblick)",
    knownIssuesIntro:
      "Die Anwendung befindet sich in aktiver Weiterentwicklung. Folgende Punkte sind derzeit noch nicht vollständig barrierefrei:",
    knownIssues: [
      "Deutsche Gebärdensprache (DGS): Es liegen noch keine geprüften DGS-Videos vor. Ein technischer Platzhalter ist vorbereitet.",
      "Interaktive Karten & 3D-Ansichten: Die 2D-Leaflet-Karte, das 3D-Stadtmodell (MapLibre) und die 3D-Eingangsvorschau (Three.js) sind visuell-grafische Canvas-/Karten-Komponenten. Als Alternative stehen die durchsuchbare Ortsliste, die Routen-Textliste und strukturierte Eingangsbeschreibungen bereit.",
      "Live-Untertitel (SpeechRecognition): Die Erkennungsqualität und Verfügbarkeit hängen vom verwendeten Browser ab (z. B. fehlende Unterstützung in Firefox). Als Alternative steht der Tipp- und Gesprächsmodus bereit.",
      "Datenqualität: OpenStreetMap-Daten und die 12 Detailprofile (Beispieldaten) sind nicht vollständig vor Ort geprüft; fehlende Angaben werden offen als „unbekannt“ gekennzeichnet.",
      "Screenreader-Tests: Automatisierte axe-core-Prüfungen laufen regelmäßig; umfassende manuelle Praxistests mit NVDA, VoiceOver und TalkBack auf allen Geräten sind noch nicht vollständig abgeschlossen.",
    ],
    testingTitle: "Bewertungsmethode",
    testingBody:
      "Die Einschätzung basiert auf einer Selbstbewertung mit automatisierten Prüfungen (Playwright + axe-core), Unit-Tests (Vitest) sowie einer manuellen Prüfliste (Tastatur, 200 % Zoom, Hochkontrast, reduzierte Bewegung).",
    feedbackTitle: "Feedback & Barrieren melden",
    feedbackBody:
      "Wenn Ihnen Barrieren in dieser Anwendung auffallen oder Sie Verbesserungsvorschläge haben, schreiben Sie uns bitte per E-Mail:",
    feedbackEmailLabel: "E-Mail senden an ahmad.s.alhalwany@gmail.com",
  },
  en: {
    footerLabel: "Accessibility Statement",
    backHome: "Back to map",
    heading: "Accessibility Statement",
    statusLabel: "Current conformance status",
    statusValue: "partially conformant",
    standardLabel: "Target standard",
    standardValue: "WCAG 2.2 Level AA & German BITV 2.0",
    dateLabel: "Last updated",
    dateValue: "As of: 2026-12-10",
    intro:
      "“Barrierefreies Trier” aims to make this web application as accessible as possible for people with disabilities and older adults. Our development target is WCAG 2.2 Level AA and BITV 2.0.",
    implementedTitle: "What is already implemented",
    implementedItems: [
      "Semantic landmarks, logical heading hierarchy, and skip links to content, map, and list.",
      "Keyboard operability, visible focus rings, Escape key closing, and focus return in dialogs.",
      "Personal needs settings (“Meine Bedürfnisse”), High Contrast mode, Dark mode, text scaling up to 200%, Plain Language, and Calm Mode.",
      "Text alternatives for the map (distance-sorted place list), routes (step-by-step text list with voice guidance & optional vibration), and 3D entrances.",
      "Live captions with split-screen Conversation Mode, WebVTT transcript for the audio tour, Emergency Info page (112 / 110 / nora), and offline-ready AAC communication board.",
    ],
    knownIssuesTitle: "Known limitations (honest overview)",
    knownIssuesIntro:
      "This application is actively being improved. The following areas are not yet fully accessible:",
    knownIssues: [
      "German Sign Language (DGS): Verified DGS videos are not yet available. A technical video slot is prepared on key pages.",
      "Interactive maps & 3D views: The 2D Leaflet map, 3D city model (MapLibre), and 3D entrance previews (Three.js) are visual canvas/map widgets. Equivalent text alternatives (place list, step-by-step route text, entrance text descriptions) are provided.",
      "Live captions (SpeechRecognition): Availability and accuracy depend on the browser (e.g. not supported in Firefox). The typing/conversation mode is offered as a fallback.",
      "Data completeness: OpenStreetMap entries and the 12 example detail profiles are not verified on site; missing fields are marked as “unknown”.",
      "Screen reader testing: Automated axe-core checks run regularly; full real-device testing with NVDA, VoiceOver, and TalkBack is still ongoing.",
    ],
    testingTitle: "Assessment method",
    testingBody:
      "This statement is based on self-assessment using automated tests (Playwright + axe-core), unit tests (Vitest), and our manual accessibility checklist (keyboard-only, 200% zoom, high contrast, reduced motion).",
    feedbackTitle: "Feedback & reporting barriers",
    feedbackBody:
      "If you encounter any accessibility barrier in this app or have suggestions for improvement, please contact us by email:",
    feedbackEmailLabel: "Send email to ahmad.s.alhalwany@gmail.com",
  },
  ar: {
    footerLabel: "بيان إمكانية الوصول",
    backHome: "العودة إلى الخريطة",
    heading: "بيان إمكانية الوصول (Erklärung zur Barrierefreiheit)",
    statusLabel: "حالة التوافق الحالية",
    statusValue: "مستوفاة جزئياً (teilweise erfüllt)",
    standardLabel: "المعيار المستهدف",
    standardValue: "WCAG 2.2 AA و BITV 2.0",
    dateLabel: "تاريخ التحديث",
    dateValue: "التاريخ: 10.12.2026",
    intro:
      "يسعى مشروع «Barrierefreies Trier» إلى جعل هذا التطبيق متاحاً بأفضل شكل ممكن للأشخاص ذوي الإعاقة وكبار السن، وفقاً لإرشادات WCAG 2.2 AA ومعيار BITV 2.0 الألماني.",
    implementedTitle: "ما تم تنفيذه بالفعل",
    implementedItems: [
      "بنية دلالية سليمة (معالم الصفحة، تدرج العناوين، وروابط التخطي إلى المحتوى والخريطة والقائمة).",
      "إمكانية الاستخدام الكامل بلوحة المفاتيح مع مؤشر تركيز واضح وإغلاق النوافذ بزر Escape وإعادة التركيز.",
      "لوحة «احتياجاتي»، وضع التباين العالي، الوضع الداكن، تكبير النص حتى 200%، اللغة المبسّطة، والوضع الهادئ.",
      "بدائل نصية مكافئة للخريطة (قائمة أماكن مرتّبة حسب المسافة)، وللمسارات (خطوة بخطوة مع توجيه صوتي واهتزاز اختياري)، ولمداخل 3D.",
      "الترجمة النصية الفورية مع وضع المحادثة، ونص كامل وملف WebVTT للجولة الصوتية، وصفحة الطوارئ (112 / 110 / nora)، ولوحة AAC تعمل دون إنترنت.",
    ],
    knownIssuesTitle: "القيود المعروفة حالياً (بكل شفافية)",
    knownIssuesIntro:
      "التطبيق قيد التطوير المستمر، وما زالت النقاط التالية غير مكتملة بالكامل:",
    knownIssues: [
      "لغة الإشارة الألمانية (DGS): لا تتوفر فيديوهات DGS معتمدة بعد، لكن تم تجهيز المكوّن التقني لربطها لاحقاً.",
      "الخرائط التفاعلية وعروض 3D: تعتمد على عناصر رسومية (Leaflet / MapLibre / Three.js)، وتتوفر بدائل نصية مكافئة لها في القوائم ووصف المداخل.",
      "الترجمة الفورية (SpeechRecognition): يعتمد دعمها ودقتها على المتصفح المستخدم، ويتوفر وضع الكتابة والمحادثة كبديل مباشر.",
      "اكتمال البيانات: بيانات OpenStreetMap والـ 12 ملفاً تفصيلياً تجريبياً غير مفحوصة ميدانياً؛ وتُعرض البيانات الناقصة بوضوح كـ «غير معروف».",
      "اختبارات قارئات الشاشة: نستخدم اختبارات axe-core المؤتمتة بانتظام، بينما تستمر الاختبارات اليدوية الشاملة على NVDA وVoiceOver وTalkBack.",
    ],
    testingTitle: "منهجية التقييم",
    testingBody:
      "يعتمد هذا البيان على التقييم الذاتي باستخدام اختبارات Playwright + axe-core المؤتمتة، واختبارات الوحدة (Vitest)، وقائمة الفحص اليدوي.",
    feedbackTitle: "إرسال ملاحظات أو الإبلاغ عن عائق",
    feedbackBody:
      "إذا واجهت أي عائق في استخدام التطبيق أو كان لديك اقتراح لتحسين إمكانية الوصول، يُرجى مراسلتنا عبر البريد الإلكتروني:",
    feedbackEmailLabel: "إرسال بريد إلى ahmad.s.alhalwany@gmail.com",
  },
  uk: {
    footerLabel: "Заява про доступність",
    backHome: "Назад до карти",
    heading: "Заява про доступність (Erklärung zur Barrierefreiheit)",
    statusLabel: "Поточний стан відповідності",
    statusValue: "частково відповідає (teilweise erfüllt)",
    standardLabel: "Цільовий стандарт",
    standardValue: "WCAG 2.2 рівень AA та BITV 2.0",
    dateLabel: "Станом на",
    dateValue: "Станом на: 10.12.2026",
    intro:
      "Проєкт «Barrierefreies Trier» прагне зробити цей вебзастосунок максимально доступним для людей з інвалідністю та людей старшого віку відповідно до WCAG 2.2 AA і BITV 2.0.",
    implementedTitle: "Що вже реалізовано",
    implementedItems: [
      "Семантична структура сторінок, логічні заголовки та швидкі посилання до вмісту, карти й списку.",
      "Повна навігація з клавіатури, контрастний фокус, закриття діалогів клавішею Escape та повернення фокуса.",
      "Панель «Мої потреби», режим високого контрасту, темна тема, масштаб шрифту до 200%, проста мова та спокійний режим.",
      "Текстові альтернативи для карти, маршрутів (покроковий текст із голосовим супроводом та вібрацією) і 3D-входів.",
      "Живі субтитри з режимом розмови, стенограма WebVTT для аудіотуру, сторінка екстреної допомоги (112 / 110 / nora) та офлайн-дошка AAC.",
    ],
    knownIssuesTitle: "Відомі обмеження (чесний огляд)",
    knownIssuesIntro:
      "Застосунок постійно вдосконалюється. Наразі не повністю доступними залишаються:",
    knownIssues: [
      "Німецька жестова мова (DGS): перевірених відео DGS ще немає, але технічний компонент підготовлено.",
      "Інтерактивні карти та 3D-сцени: є візуальними полотнами (Leaflet / MapLibre / Three.js), для яких надано текстові альтернативи.",
      "Живі субтитри (SpeechRecognition): підтримка залежить від браузера; як альтернатива доступний режим введення тексту.",
      "Повнота даних: дані OpenStreetMap і 12 прикладів детальних профілів не перевірені на місці; відсутні поля позначено як «невідомо».",
      "Тестування скрінрідерами: регулярно запускаються тести axe-core; повне ручне тестування в NVDA, VoiceOver та TalkBack триває.",
    ],
    testingTitle: "Метод оцінювання",
    testingBody:
      "Оцінювання базується на самоперевірці за допомогою автоматизованих тестів Playwright + axe-core, модульних тестів Vitest та ручного чекліста.",
    feedbackTitle: "Зворотний зв’язок і повідомлення про бар’єри",
    feedbackBody:
      "Якщо ви виявили бар’єри доступності або маєте пропозиції щодо покращення, напишіть нам електронною поштою:",
    feedbackEmailLabel: "Написати на ahmad.s.alhalwany@gmail.com",
  },
};
