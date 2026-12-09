import type { Locale } from "./types";

export interface DeafSupportCopy {
  dgs: {
    heading: string;
    statusBadge: string;
    body: string;
    preparedNote: string;
    videoLabel: string;
  };
  emergency: {
    navLabel: string;
    heading: string;
    subheading: string;
    voiceEmergencyTitle: string;
    ambulanceTitle: string;
    ambulanceDesc: string;
    policeTitle: string;
    policeDesc: string;
    noraTitle: string;
    noraBadge: string;
    noraDesc: string;
    noraPoints: string[];
    noraLinkLabel: string;
    assistiveCtaTitle: string;
    assistiveCtaBody: string;
    openCaptionsBtn: string;
    backHome: string;
  };
  visualCue: {
    activeBadge: string;
    hapticBadge: string;
    visualOnlyHint: string;
  };
}

export const DEAF_SUPPORT_COPY: Record<Locale, DeafSupportCopy> = {
  de: {
    dgs: {
      heading: "Deutsche Gebärdensprache (DGS)",
      statusBadge: "Noch nicht verfügbar – vorbereitet",
      body: "Diese Anwendung ist derzeit noch nicht in Deutscher Gebärdensprache (DGS) verfügbar. Es werden bewusst keine maschinell erzeugten oder unechten Gebärdeninhalte verwendet.",
      preparedNote:
        "Technisch vorbereitet: Sobald geprüfte DGS-Videos bereitstehen, kann diese Komponente auf jeder Seite direkt ein DGS-Video mit Untertiteln einblenden.",
      videoLabel: "Video in Deutscher Gebärdensprache (DGS)",
    },
    emergency: {
      navLabel: "Notfall (112 / nora)",
      heading: "Notfall-Informationen (112, 110 & nora)",
      subheading:
        "Schnelle Hilfe im Notfall – auch ohne Sprechen oder Telefonieren über die offizielle Notruf-App nora.",
      voiceEmergencyTitle: "Notrufnummern in Deutschland",
      ambulanceTitle: "112 – Feuerwehr & Rettungsdienst",
      ambulanceDesc:
        "Bei medizinischen Notfällen, Unfällen oder Feuer (europaweit kostenlos).",
      policeTitle: "110 – Polizei",
      policeDesc:
        "Bei akuter Gefahr, Bedrohung oder Straftaten (deutschlandweit kostenlos).",
      noraTitle: "nora – Offizielle Notruf-App (ohne Sprechen)",
      noraBadge: "Für gehörlose, schwerhörige & Menschen mit Sprechbehinderung",
      noraDesc:
        "Mit der offiziellen Notruf-App der Bundesländer („nora“) erreichen Sie Polizei, Feuerwehr und Rettungsdienst per Text und Standortübermittlung – ganz ohne Sprachanruf.",
      noraPoints: [
        "Direkte Verbindung zur zuständigen Leitstelle über Text-Chat und kurze Abfragen.",
        "Übermittelt Ihren genauen Standort automatisch (GPS).",
        "Kostenlos für Android und iOS; einmalige Registrierung vor dem Ernstfall empfohlen.",
      ],
      noraLinkLabel: "Zur offiziellen nora-Website (nora-notruf.de)",
      assistiveCtaTitle: "Kommunikationshilfe vor Ort",
      assistiveCtaBody:
        "Nutzen Sie Live-Untertitel oder die Notfall-Karte im Hilfe-Zentrum, um sich mit Rettungskräften schriftlich zu verständigen.",
      openCaptionsBtn: "Hilfe-Zentrum (Untertitel & AAC) öffnen",
      backHome: "Zurück zur Karte",
    },
    visualCue: {
      activeBadge: "Visueller Hinweis aktiv",
      hapticBadge: "Vibration aktiv",
      visualOnlyHint: "Alle Hinweise werden auch sichtbar als Text angezeigt.",
    },
  },
  en: {
    dgs: {
      heading: "German Sign Language (DGS)",
      statusBadge: "Not yet available – prepared",
      body: "This application is not yet available in German Sign Language (DGS). We intentionally do not use generated or fake sign language content.",
      preparedNote:
        "Prepared for DGS videos: As soon as verified DGS video URLs are configured, this component can display a captioned DGS video on each page.",
      videoLabel: "German Sign Language (DGS) video",
    },
    emergency: {
      navLabel: "Emergency (112 / nora)",
      heading: "Emergency Information (112, 110 & nora)",
      subheading:
        "Quick help in an emergency — including silent text-based contact via the official German emergency app nora.",
      voiceEmergencyTitle: "Emergency numbers in Germany",
      ambulanceTitle: "112 – Fire & Ambulance",
      ambulanceDesc:
        "For medical emergencies, accidents, or fires (free across Europe).",
      policeTitle: "110 – Police",
      policeDesc:
        "For immediate danger, threats, or crimes (free across Germany).",
      noraTitle: "nora – Official German Emergency App (no voice call needed)",
      noraBadge: "For deaf, hard-of-hearing & speech-impaired people",
      noraDesc:
        "With Germany's official emergency app “nora”, you can contact police, fire services, and ambulance via text and automatic location sharing without speaking.",
      noraPoints: [
        "Direct text communication with the local emergency dispatch center.",
        "Automatically shares your GPS location.",
        "Free on Android and iOS; register once in advance before an emergency.",
      ],
      noraLinkLabel: "Open official nora website (nora-notruf.de)",
      assistiveCtaTitle: "On-site communication aid",
      assistiveCtaBody:
        "Use Live Captions or the AAC emergency card in the Assistive Hub to communicate in writing with responders.",
      openCaptionsBtn: "Open Assistive Hub (Captions & AAC)",
      backHome: "Back to map",
    },
    visualCue: {
      activeBadge: "Visual cue active",
      hapticBadge: "Vibration active",
      visualOnlyHint: "All cues are also displayed visually as text.",
    },
  },
  ar: {
    dgs: {
      heading: "لغة الإشارة الألمانية (DGS)",
      statusBadge: "غير متوفرة بعد – جاهزة للدمج",
      body: "هذا التطبيق غير متوفر حالياً بلغة الإشارة الألمانية (DGS). نحن لا نستخدم أي محتوى إشارة مزيّف أو مولّد آلياً.",
      preparedNote:
        "مهيّأ تقنياً: بمجرد توفر فيديوهات DGS معتمدة وربط عناوينها، يمكن لهذا المكوّن عرض فيديو بلغة الإشارة مع ترجمة نصية في كل صفحة.",
      videoLabel: "فيديو بلغة الإشارة الألمانية (DGS)",
    },
    emergency: {
      navLabel: "الطوارئ (112 / nora)",
      heading: "معلومات الطوارئ (112 و 110 وتطبيق nora)",
      subheading:
        "مساعدة سريعة في الحالات الطارئة — حتى دون القدرة على التحدث أو الاتصال الصوتي عبر تطبيق الطوارئ الألماني الرسمي nora.",
      voiceEmergencyTitle: "أرقام الطوارئ في ألمانيا",
      ambulanceTitle: "112 – الإسعاف والإطفاء",
      ambulanceDesc:
        "للحالات الطبية الطارئة والحوادث والحرائق (مجاني في أنحاء أوروبا).",
      policeTitle: "110 – الشرطة",
      policeDesc:
        "في حالات الخطر الفوري أو التهديد أو الجرائم (مجاني في ألمانيا).",
      noraTitle: "nora – تطبيق الطوارئ الألماني الرسمي (دون اتصال صوتي)",
      noraBadge: "للصم وضعاف السمع والأشخاص ذوي صعوبات النطق",
      noraDesc:
        "يتيح لك تطبيق الطوارئ الرسمي للولايات الألمانية «nora» التواصل مع الشرطة والإطفاء والإسعاف كتابياً مع إرسال موقعك تلقائياً دون الحاجة للتحدث.",
      noraPoints: [
        "اتصال مباشر مع مركز الطوارئ المختص عبر رسائل نصية وأسئلة سريعة.",
        "إرسال موقعك الجغرافي (GPS) تلقائياً بدقة.",
        "مجاني لنظامي Android وiOS؛ يُنصح بالتسجيل المسبق لمرة واحدة قبل حدوث أي طارئ.",
      ],
      noraLinkLabel: "زيارة الموقع الرسمي لتطبيق nora (nora-notruf.de)",
      assistiveCtaTitle: "مساعدة التواصل في الموقع",
      assistiveCtaBody:
        "استخدم الترجمة النصية الحية أو بطاقة الطوارئ في مركز المساعدة للتواصل كتابياً مع فرق الإسعاف.",
      openCaptionsBtn: "فتح مركز المساعدة (الترجمة النصية وAAC)",
      backHome: "العودة إلى الخريطة",
    },
    visualCue: {
      activeBadge: "تنبيه مرئي نشط",
      hapticBadge: "اهتزاز نشط",
      visualOnlyHint: "جميع التنبيهات الصوتية تُعرض أيضاً كنص مرئي واضح.",
    },
  },
  uk: {
    dgs: {
      heading: "Німецька жестова мова (DGS)",
      statusBadge: "Ще недоступно – підготовлено",
      body: "Цей застосунок наразі ще не доступний німецькою жестовою мовою (DGS). Ми свідомо не використовуємо фейковий або автоматично згенерований контент жестовою мовою.",
      preparedNote:
        "Технічно підготовлено: щойно з’являться перевірені відео DGS, цей компонент зможе відображати відео з субтитрами на кожній сторінці.",
      videoLabel: "Відео німецькою жестовою мовою (DGS)",
    },
    emergency: {
      navLabel: "Екстрено (112 / nora)",
      heading: "Екстрена інформація (112, 110 та nora)",
      subheading:
        "Швидка допомога в екстреній ситуації — навіть без голосового дзвінка через офіційний німецький застосунок nora.",
      voiceEmergencyTitle: "Номери екстрених служб у Німеччині",
      ambulanceTitle: "112 – Швидка допомога та пожежна служба",
      ambulanceDesc:
        "При невідкладних медичних станах, нещасних випадках або пожежі (безкоштовно по всій Європі).",
      policeTitle: "110 – Поліція",
      policeDesc:
        "При безпосередній небезпеці, загрозі або правопорушенні (безкоштовно в Німеччині).",
      noraTitle: "nora – Офіційний екстрений застосунок (без голосу)",
      noraBadge: "Для глухих, слабочуючих та людей із порушеннями мовлення",
      noraDesc:
        "Офіційний застосунок федеральних земель Німеччини «nora» дозволяє викликати поліцію, пожежників і швидку за допомогою тексту та автоматичної передачі геолокації без розмови.",
      noraPoints: [
        "Прямий текстовий зв’язок із найближчим диспетчерським центром.",
        "Автоматична передача вашого місцезнаходження (GPS).",
        "Безкоштовно для Android та iOS; рекомендовано зареєструватися заздалегідь.",
      ],
      noraLinkLabel: "Офіційний сайт nora (nora-notruf.de)",
      assistiveCtaTitle: "Допомога у спілкуванні на місці",
      assistiveCtaBody:
        "Використовуйте живі субтитри або екстрену картку AAC у центрі допомоги для письмового спілкування з рятувальниками.",
      openCaptionsBtn: "Відкрити центр допомоги (Субтитри та AAC)",
      backHome: "Назад до карти",
    },
    visualCue: {
      activeBadge: "Візуальний сигнал активний",
      hapticBadge: "Вібрація активна",
      visualOnlyHint: "Усі звукові підказки також дублюються видимим текстом.",
    },
  },
};
