import type { Locale } from "./types";

export interface TrustCopy {
  routeDisclaimerTitle: string;
  routeDisclaimerBody: string;
  reportNonOfficialTitle: string;
  reportNonOfficialBody: string;
  reportSubmitError: string;
  reportCooldownError: string;
  reportOutOfTrierError: string;
  reportMinTitleError: string;
  reportMinDescError: string;
  reportGeoDenied: string;
  reportGeoOutsideTrier: string;
  visionCapabilitiesNote: string;
  visionFileTooLarge: string;
  visionUnsupportedFormat: string;
  visionRateLimited: string;
  visionUploadedAlt: string;
  aboutIndependenceTitle: string;
  aboutIndependenceBody: string;
  aboutA11yStatementLink: string;
  reportPhotoLabel: string;
  reportPhotoHint: string;
  reportPhotoRemove: string;
  reportPhotoAlt: string;
  reportDuplicateError: string;
  reportCloudFallbackWarning: string;
  reportLocalOnlyNote: string;
  demoProfilesSummary: string;
  realReportsHeading: string;
  realReportsEmpty: string;
  exampleReportsHeading: string;
  exampleMeasurementLabel: string;
  reportPhotoUploadFailed: string;
  reportPhotoLocalPreviewOnly: string;
  reportPhotoUploaded: string;
}

export const TRUST_COPY: Record<Locale, TrustCopy> = {
  de: {
    routeDisclaimerTitle: "Hinweis zur Verlässlichkeit der Route",
    routeDisclaimerBody:
      "Diese Berechnung ist nur ein Vorschlag auf Basis verfügbarer OpenStreetMap-Daten (ODbL) und Community-Meldungen. Fehlende Tags (Belag, Steigung, Breite) werden nicht als barrierefrei gewertet. Kurzfristige Baustellen, parkende Fahrzeuge oder unkartierte Hindernisse können vor Ort abweichen — keine Garantie für Barrierefreiheit und nicht als alleinige Grundlage für reale Fahrten nutzen.",
    reportNonOfficialTitle: "Unabhängige Community-Meldung & Datenschutz",
    reportNonOfficialBody:
      "Ihr Eintrag wird auf der Community-Karte veröffentlicht, ersetzt aber keine offizielle Meldung bei der Stadt Trier und bedeutet nicht, dass eine Behörde das Hindernis kennt oder behebt. Bitte geben Sie keine personenbezogenen Daten (z. B. Namen, Telefonnummern, Kfz-Kennzeichen) an.",
    reportSubmitError:
      "Die Meldung konnte leider nicht gespeichert werden. Bitte prüfen Sie Ihre Eingaben und versuchen Sie es erneut.",
    reportCooldownError:
      "Bitte warten Sie kurz (15 Sekunden), bevor Sie eine weitere Meldung absenden.",
    reportOutOfTrierError:
      "Die Koordinaten müssen innerhalb des Stadtgebiets Trier liegen (Breite 49.65–49.85, Länge 6.50–6.80).",
    reportMinTitleError: "Bitte geben Sie mindestens 3 Zeichen ein.",
    reportMinDescError:
      "Bitte beschreiben Sie das Hindernis mit mindestens 5 Zeichen.",
    reportGeoDenied:
      "Standortzugriff wurde nicht erteilt – es bleiben die Standard-Koordinaten für Trier eingestellt.",
    reportGeoOutsideTrier:
      "Ihr aktueller Standort liegt außerhalb von Trier – es bleiben die Koordinaten für Trier eingestellt.",
    visionCapabilitiesNote:
      "Was die KI kann: sichtbare Schilder, Aushänge und grobe Hindernisse beschreiben. Was sie nicht kann: exakte Maße garantieren, verdeckte Stufen erkennen oder sichere Straßenquerungen beurteilen. Hochgeladene Fotos werden nicht dauerhaft gespeichert.",
    visionFileTooLarge:
      "Das ausgewählte Bild ist zu groß (maximal 4 MB). Bitte wählen Sie ein kleineres Foto.",
    visionUnsupportedFormat:
      "Nicht unterstütztes Dateiformat. Bitte laden Sie ein JPEG-, PNG- oder WebP-Bild hoch.",
    visionRateLimited:
      "Zu viele Anfragen in kurzer Zeit. Bitte warten Sie einen Moment und versuchen Sie es erneut.",
    visionUploadedAlt: "Ausgewähltes Foto zur Barrierefreiheits-Analyse",
    aboutIndependenceTitle: "Unabhängige ehrenamtliche Initiative",
    aboutIndependenceBody:
      "Barrierefreies Trier ist ein privates, unabhängiges Open-Source-Projekt aus der Community. Es steht in keiner offiziellen Partnerschaft mit der Stadt Trier, ersetzt keine städtischen Auskunftsstellen und beansprucht keine amtliche Zertifizierung.",
    aboutA11yStatementLink: "Zur Erklärung zur Barrierefreiheit",
    reportPhotoLabel: "Foto des Hindernisses (optional)",
    reportPhotoHint:
      "JPEG, PNG oder WebP, max. 4 MB. Bitte fotografieren Sie keine Gesichter oder Kfz-Kennzeichen. Cloud-Upload nur wenn Storage verfügbar; sonst lokale Vorschau + Textmeldung.",
    reportPhotoRemove: "Foto entfernen",
    reportPhotoAlt: "Foto zum gemeldeten Hindernis",
    reportDuplicateError:
      "Eine aktive Meldung mit demselben Titel und Ort existiert bereits. Bitte bestätigen Sie stattdessen die bestehende Meldung unten.",
    reportCloudFallbackWarning:
      "Die Cloud-Datenbank (Firebase) war momentan nicht erreichbar. Ihr Eintrag wurde nur lokal in diesem Browser zwischengespeichert und noch nicht öffentlich veröffentlicht.",
    reportLocalOnlyNote:
      "(Lokal im Browser gespeichert – keine Cloud-Datenbank konfiguriert.)",
    demoProfilesSummary:
      "12 beispielhafte Standortprofile – nicht vor Ort geprüft.",
    realReportsHeading: "Eingereichte Community-Meldungen",
    realReportsEmpty:
      "Noch keine eigenen Community-Meldungen vorhanden. Reichen Sie oben die erste Meldung ein.",
    exampleReportsHeading: "Beispielmeldungen (Demo – nicht vor Ort geprüft)",
    exampleMeasurementLabel: "Beispielmaß – nicht vor Ort gemessen",
    reportPhotoUploadFailed:
      "Der Textbericht wurde gespeichert, das Foto konnte jedoch nicht in die Cloud hochgeladen werden (Speicher ggf. nicht verfügbar). Es blieb nur als lokale Vorschau in diesem Browser.",
    reportPhotoLocalPreviewOnly:
      "Foto nur als lokale Vorschau gespeichert — kein Cloud-Upload.",
    reportPhotoUploaded: "Foto wurde mit der Meldung in die Cloud hochgeladen.",
  },
  en: {
    routeDisclaimerTitle: "Route reliability notice",
    routeDisclaimerBody:
      "This calculation is only a suggestion based on available OpenStreetMap data (ODbL) and community reports. Missing tags (surface, incline, width) are not treated as accessible. Temporary roadworks, parked vehicles, or unmapped barriers may differ on site — not a guarantee of accessibility and not a sole basis for real travel.",
    reportNonOfficialTitle: "Independent community report & privacy",
    reportNonOfficialBody:
      "Your submission appears on the Barrierefreies Trier community map, but it does not replace an official report to the City of Trier and does not mean an authority has received or resolved it. Please do not include personal data (names, phone numbers, license plates).",
    reportSubmitError:
      "Could not save your report. Please check your inputs and try again.",
    reportCooldownError:
      "Please wait a moment (15 seconds) before submitting another report.",
    reportOutOfTrierError:
      "Coordinates must be inside the Trier area (latitude 49.65–49.85, longitude 6.50–6.80).",
    reportMinTitleError: "Please enter at least 3 characters.",
    reportMinDescError:
      "Please describe the barrier using at least 5 characters.",
    reportGeoDenied:
      "Location permission was denied — default Trier coordinates remain selected.",
    reportGeoOutsideTrier:
      "Your current location is outside Trier — Trier coordinates remain selected.",
    visionCapabilitiesNote:
      "What AI can do: read visible signs/notices and describe obvious obstacles. What it cannot do: guarantee exact measurements, detect hidden steps, or assess safe street crossings. Uploaded photos are not stored permanently.",
    visionFileTooLarge:
      "The selected image is too large (maximum 4 MB). Please choose a smaller photo.",
    visionUnsupportedFormat:
      "Unsupported file format. Please upload a JPEG, PNG, or WebP image.",
    visionRateLimited:
      "Too many requests in a short time. Please wait a moment and try again.",
    visionUploadedAlt: "Selected photo for accessibility analysis",
    aboutIndependenceTitle: "Independent volunteer initiative",
    aboutIndependenceBody:
      "Barrierefreies Trier is an independent, non-commercial open-source community project. It is not affiliated with or endorsed by the City of Trier and does not replace official municipal services.",
    aboutA11yStatementLink: "Read Accessibility Statement",
    reportPhotoLabel: "Photo of the barrier (optional)",
    reportPhotoHint:
      "JPEG, PNG, or WebP, max 4 MB. Please avoid capturing faces or license plates. Cloud upload only if Storage is available; otherwise local preview + text report.",
    reportPhotoRemove: "Remove photo",
    reportPhotoAlt: "Photo of the reported barrier",
    reportDuplicateError:
      "An active report with the same title and location already exists. Please confirm the existing report below instead.",
    reportCloudFallbackWarning:
      "The cloud database (Firebase) could not be reached. Your entry was saved locally in this browser only and has not been published publicly.",
    reportLocalOnlyNote:
      "(Saved locally in this browser — no cloud database configured.)",
    demoProfilesSummary:
      "12 example location profiles — not verified on site.",
    realReportsHeading: "Submitted community reports",
    realReportsEmpty:
      "No user-submitted community reports yet. Submit the first report above.",
    exampleReportsHeading: "Example reports (Demo — not verified on site)",
    exampleMeasurementLabel: "Example measurement — not measured on site",
    reportPhotoUploadFailed:
      "The text report was saved, but the photo could not be uploaded to the cloud (storage may be unavailable). It remains a local preview in this browser only.",
    reportPhotoLocalPreviewOnly:
      "Photo saved as a local preview only — no cloud upload.",
    reportPhotoUploaded: "Photo was uploaded to the cloud with the report.",
  },
  ar: {
    routeDisclaimerTitle: "ملاحظة حول موثوقية المسار",
    routeDisclaimerBody:
      "هذا الحساب مجرّد اقتراح استناداً إلى بيانات OpenStreetMap المتوفرة (ODbL) وبلاغات المجتمع. الوسوم الناقصة (السطح، الميل، العرض) لا تُعدّ ميسّرة. قد تختلف الأعمال المؤقتة أو السيارات المتوقفة أو العوائق غير المُعيَّنة — دون ضمان لإمكانية الوصول، ولا يُعتمد عليه وحده للتنقّل الفعلي.",
    reportNonOfficialTitle: "بلاغ مجتمعي مستقل وحماية الخصوصية",
    reportNonOfficialBody:
      "يظهر بلاغك على خريطة المجتمع في «ترير بلا عوائق»، لكنه لا يُغني عن البلاغ الرسمي لدى بلدية ترير ولا يعني أن جهة رسمية استلمت المشكلة أو عالجتها. يرجى عدم إدخال بيانات شخصية (أسماء، أرقام هواتف، لوحات سيارات).",
    reportSubmitError:
      "تعذّر حفظ البلاغ. يرجى التحقق من الحقول والمحاولة مرة أخرى.",
    reportCooldownError:
      "يرجى الانتظار 15 ثانية قبل إرسال بلاغ آخر.",
    reportOutOfTrierError:
      "يجب أن تكون الإحداثيات ضمن نطاق مدينة ترير (خط العرض 49.65–49.85، خط الطول 6.50–6.80).",
    reportMinTitleError: "يرجى إدخال 3 أحرف على الأقل.",
    reportMinDescError: "يرجى وصف العائق بـ 5 أحرف على الأقل.",
    reportGeoDenied:
      "لم يتم منح إذن الموقع — ستبقى إحداثيات ترير الافتراضية مفعّلة.",
    reportGeoOutsideTrier:
      "موقعك الحالي خارج حدود مدينة ترير — ستبقى إحداثيات ترير مفعّلة.",
    visionCapabilitiesNote:
      "ما يستطيع الذكاء الاصطناعي فعله: قراءة اللوحات والإعلانات الواضحة ووصف العوائق الظاهرة. ما لا يستطيع فعله: ضمان القياسات الدقيقة أو رصد الدرجات المخفية أو تقييم أمان عبور الشوارع. لا يتم حفظ الصور المرفوعة بشكل دائم.",
    visionFileTooLarge:
      "حجم الصورة المختارة كبير جداً (الحد الأقصى 4 ميغابايت). يرجى اختيار صورة أصغر.",
    visionUnsupportedFormat:
      "صيغة الملف غير مدعومة. يرجى رفع صورة بصيغة JPEG أو PNG أو WebP.",
    visionRateLimited:
      "تم إرسال طلبات كثيرة خلال وقت قصير. يرجى الانتظار قليلاً ثم المحاولة مجدداً.",
    visionUploadedAlt: "الصورة المختارة لتحليل إمكانية الوصول",
    aboutIndependenceTitle: "مبادرة تطوعية مستقلة",
    aboutIndependenceBody:
      "«ترير بلا عوائق» مشروع مجتمعي مفتوح المصدر ومستقل وغير ربحي. لا يمثّل بلدية ترير ولا يرتبط بشراكة رسمية معها، ولا يُعد بديلاً عن الخدمات البلدية الرسمية.",
    aboutA11yStatementLink: "الانتقال إلى بيان إمكانية الوصول",
    reportPhotoLabel: "صورة للعائق (اختياري)",
    reportPhotoHint:
      "صيغة JPEG أو PNG أو WebP بحد أقصى 4 ميغابايت. يرجى عدم تصوير وجوه أو لوحات. الرفع السحابي فقط إن توفّر التخزين؛ وإلا معاينة محلية مع البلاغ النصي.",
    reportPhotoRemove: "إزالة الصورة",
    reportPhotoAlt: "صورة العائق المُبلَّغ عنه",
    reportDuplicateError:
      "يوجد بالفعل بلاغ نشط بنفس العنوان والمكان. يرجى تأكيد البلاغ الموجود في القائمة أدناه بدل التكرار.",
    reportCloudFallbackWarning:
      "تعذّر الوصول إلى قاعدة البيانات السحابية (Firebase) حالياً. تم حفظ البلاغ محلياً في هذا المتصفح فقط ولم يُنشر للعامة بعد.",
    reportLocalOnlyNote:
      "(تم الحفظ محلياً في هذا المتصفح — قاعدة البيانات السحابية غير مفعّلة.)",
    demoProfilesSummary:
      "12 ملفاً تفصيلياً تجريبياً – لم يتم التحقق منها ميدانياً.",
    realReportsHeading: "بلاغات المجتمع المُرسَلة",
    realReportsEmpty:
      "لا توجد بلاغات مجتمعية مُرسَلة بعد. يمكنك إرسال أول بلاغ من النموذج أعلاه.",
    exampleReportsHeading: "بلاغات تجريبية (أمثلة – لم يتم التحقق منها ميدانياً)",
    exampleMeasurementLabel: "قياس تجريبي – لم يُقَس ميدانياً",
    reportPhotoUploadFailed:
      "تم حفظ البلاغ النصي، لكن تعذّر رفع الصورة إلى السحابة (قد يكون التخزين غير متاح). بقيت معاينة محلية في هذا المتصفح فقط.",
    reportPhotoLocalPreviewOnly:
      "الصورة محفوظة كمعاينة محلية فقط — بلا رفع سحابي.",
    reportPhotoUploaded: "تم رفع الصورة مع البلاغ إلى السحابة.",
  },
  uk: {
    routeDisclaimerTitle: "Примітка щодо надійності маршруту",
    routeDisclaimerBody:
      "Цей розрахунок — лише пропозиція на основі наявних даних OpenStreetMap (ODbL) та повідомлень спільноти. Відсутні теги (покриття, ухил, ширина) не вважаються доступними. Тимчасові ремонти, припарковані авто або невідображені перешкоди можуть відрізнятися на місці — без гарантії доступності й не як єдина підстава для реальної поїздки.",
    reportNonOfficialTitle: "Незалежне повідомлення спільноти та приватність",
    reportNonOfficialBody:
      "Ваш запис публікується на карті спільноти, але не замінює офіційне звернення до міста Трір і не означає, що установа вже отримала або усунула проблему. Будь ласка, не вказуйте персональні дані (імена, телефони, номерні знаки).",
    reportSubmitError:
      "Не вдалося зберегти повідомлення. Перевірте поля та спробуйте ще раз.",
    reportCooldownError:
      "Зачекайте 15 секунд перед надсиланням наступного повідомлення.",
    reportOutOfTrierError:
      "Координати мають бути в межах Тріра (широта 49.65–49.85, довгота 6.50–6.80).",
    reportMinTitleError: "Введіть щонайменше 3 символи.",
    reportMinDescError: "Опишіть перешкоду щонайменше 5 символами.",
    reportGeoDenied:
      "Доступ до геолокації не надано — залишено стандартні координати Тріра.",
    reportGeoOutsideTrier:
      "Ваше розташування за межами Тріра — залишено координати Тріра.",
    visionCapabilitiesNote:
      "Що може ШІ: зчитувати видимі вивіски/оголошення й описувати помітні перешкоди. Чого він не може: гарантувати точні виміри, бачити приховані сходинки чи оцінювати безпеку переходу вулиці. Завантажені фото не зберігаються постійно.",
    visionFileTooLarge:
      "Вибране зображення завелике (максимум 4 МБ). Виберіть менше фото.",
    visionUnsupportedFormat:
      "Непідтримуваний формат файлу. Завантажте JPEG, PNG або WebP.",
    visionRateLimited:
      "Забагато запитів за короткий час. Зачекайте трохи і спробуйте знову.",
    visionUploadedAlt: "Вибране фото для аналізу доступності",
    aboutIndependenceTitle: "Незалежна волонтерська ініціатива",
    aboutIndependenceBody:
      "Barrierefreies Trier — приватний, некомерційний open-source проєкт спільноти. Він не є офіційним сервісом міста Трір і не замінює муніципальні служби.",
    aboutA11yStatementLink: "Переглянути заяву про доступність",
    reportPhotoLabel: "Фото перешкоди (необов'язково)",
    reportPhotoHint:
      "JPEG, PNG або WebP, макс. 4 МБ. Не фотографуйте обличчя чи номерні знаки. Хмарне завантаження лише якщо Storage доступне; інакше локальний перегляд + текстове повідомлення.",
    reportPhotoRemove: "Видалити фото",
    reportPhotoAlt: "Фото повідомленої перешкоди",
    reportDuplicateError:
      "Активне повідомлення з такою ж назвою та місцем уже існує. Підтвердьте наявне повідомлення нижче.",
    reportCloudFallbackWarning:
      "Хмарна база даних (Firebase) зараз недоступна. Запис збережено лише локально в цьому браузері й ще не опубліковано публічно.",
    reportLocalOnlyNote:
      "(Збережено локально в цьому браузері — хмарна база даних не налаштована.)",
    demoProfilesSummary:
      "12 прикладів профілів локацій – не перевірено на місці.",
    realReportsHeading: "Надіслані повідомлення спільноти",
    realReportsEmpty:
      "Повідомлень від користувачів ще немає. Надішліть перше повідомлення вище.",
    exampleReportsHeading: "Приклади повідомлень (Демо – не перевірено на місці)",
    exampleMeasurementLabel: "Приклад виміру – не виміряно на місці",
    reportPhotoUploadFailed:
      "Текстове повідомлення збережено, але фото не вдалося завантажити в хмару (сховище може бути недоступне). Залишився лише локальний попередній перегляд у цьому браузері.",
    reportPhotoLocalPreviewOnly:
      "Фото збережено лише як локальний попередній перегляд — без хмарного завантаження.",
    reportPhotoUploaded: "Фото завантажено в хмару разом із повідомленням.",
  },
};
