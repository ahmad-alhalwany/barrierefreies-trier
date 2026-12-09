import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export type VisionAnalysisMode = "sign" | "document" | "surroundings";

export interface VisionAnalysisResponse {
  mode: "gemini" | "demo";
  extractedText: string;
  obstacleSummary: string;
  navigationTip: string;
  spokenText: string;
  followUpAnswer?: string;
}

type SupportedLocale = "de" | "ar" | "en" | "uk";

const DEMO_SCENES: Record<
  SupportedLocale,
  Record<"sign" | "notice" | "obstacle" | "fallback", Omit<VisionAnalysisResponse, "mode">>
> = {
  de: {
    sign: {
      extractedText:
        "Stadt Trier – Baustelle Simeonstraße. Gehweg gesperrt bis 18.12. Barrierefreie Umleitung links über die Glockenstraße (ca. 60 m).",
      obstacleSummary:
        "Absperrgitter direkt voraus über den rechten Gehweg. Davor liegt eine gelb markierte Kabelbrücke (ca. 3 cm Höhe).",
      navigationTip:
        "Biegen Sie nach etwa drei Metern links ab und folgen Sie dem ebenen Seitenweg Richtung Glockenstraße.",
      spokenText:
        "Achtung Baustelle in der Simeonstraße. Der rechte Gehweg ist gesperrt. Vor Ihnen steht ein Absperrgitter mit einer niedrigen Kabelbrücke. Eine barrierefreie Umleitung führt links über die Glockenstraße.",
    },
    notice: {
      extractedText:
        "Rathaus Trier – Bürgeramt. Öffnungszeiten: Mo–Mi 08:00–16:00 Uhr, Do 08:00–18:00 Uhr, Fr 08:00–12:30 Uhr. Barrierefreier Aufzug im Foyer rechts.",
      obstacleSummary:
        "Aushang in einer Glasvitrine neben der automatischen Schiebetür. Keine Stolperfallen im Eingangsbereich erkannt.",
      navigationTip:
        "Der stufenlose Haupteingang öffnet automatisch. Direkt rechts befindet sich der Aufzug mit Sprachansage.",
      spokenText:
        "Behörden-Aushang Rathaus Trier Bürgeramt. Geöffnet Montag bis Mittwoch von 8 bis 16 Uhr, Donnerstag bis 18 Uhr und Freitag bis 12 Uhr 30. Der barrierefreie Aufzug befindet sich im Foyer rechts.",
    },
    obstacle: {
      extractedText:
        "Eingang Altstadt – Historisches Gebäude (Kein Hinweisschild für eine Rampe sichtbar).",
      obstacleSummary:
        "Zwei unregelmäßige Sandsteinstufen (ca. 17 cm hoch) ohne Handlauf. Davor liegt grobes Trierer Kopfsteinpflaster.",
      navigationTip:
        "Für Rollstühle oder Rollatoren nicht selbstständig passierbar. Prüfen Sie die Seitenstraße auf einen stufenlosen Nebeneingang.",
      spokenText:
        "Vorsicht Hindernis erkannt. Vor Ihnen liegt unebenes Kopfsteinpflaster, gefolgt von zwei etwa 17 Zentimeter hohen Sandsteinstufen ohne Handlauf. Für Rollstühle ist dieser Eingang nicht geeignet.",
    },
    fallback: {
      extractedText:
        "Demo-Modus aktiv (kein GEMINI_API_KEY hinterlegt). Im Live-Betrieb liest Gemini Vision hier alle deutschen Schilder und Aushänge automatisch vor.",
      obstacleSummary:
        "Eingangsbereich analysiert: Achten Sie in der Trierer Innenstadt besonders auf Kopfsteinpflaster und eventuelle Eingangsstufen.",
      navigationTip:
        "Setzen Sie GEMINI_API_KEY in .env.local für echte Echtzeit-Bildanalyse mit Gemini 4 Hydrogen.",
      spokenText:
        "Demo-Modus aktiv. Das Bild wurde erfolgreich empfangen. Für eine Echtzeit-Beschreibung hinterlegen Sie bitte einen Gemini API-Schlüssel.",
    },
  },
  ar: {
    sign: {
      extractedText:
        "بلدية ترير – أعمال طرق في شارع Simeonstraße. الرصيف مغلق حتى 18.12. تحويل ميسّر يساراً عبر شارع Glockenstraße (60 متراً).",
      obstacleSummary:
        "حاجز معدني مباشرة أمامك يغلق الرصيف الأيمن، وأمامه جسر كابلات أصفر بارتفاع 3 سم.",
      navigationTip:
        "انعطف يساراً بعد نحو ثلاثة أمتار واتبع المسار المستوي باتجاه شارع Glockenstraße.",
      spokenText:
        "انتبه، توجد أعمال طرق في شارع سيميون شتراسه. الرصيف الأيمن مغلق بحاجز معدني. يوجد مسار بديل وميسّر على جهة اليسار عبر شارع غلوكن شتراسه.",
    },
    notice: {
      extractedText:
        "بلدية ترير – مكتب المواطنين. أوقات الدوام: الإثنين–الأربعاء 08:00–16:00، الخميس 08:00–18:00، الجمعة 08:00–12:30. المصعد الميسّر في البهو يميناً.",
      obstacleSummary:
        "إعلان داخل لوحة زجاجية بجانب الباب الأوتوماتيكي. لا توجد عوائق أو درجات أمام المدخل.",
      navigationTip:
        "المدخل خالٍ من الدرج ويفتح تلقائياً. المصعد المزوّد بالإرشاد الصوتي يقع مباشرة على اليمين.",
      spokenText:
        "إعلان رسمي في بلدية ترير مكتب المواطنين. الدوام من الإثنين إلى الأربعاء حتى الرابعة مساءً، والخميس حتى السادسة، والجمعة حتى الثانية عشرة والنصف. المصعد الميسّر على يمين المدخل.",
    },
    obstacle: {
      extractedText:
        "مدخل مبنى تاريخي في البلدة القديمة (لا توجد لوحة تشير إلى وجود منحدر).",
      obstacleSummary:
        "درجتان حجريتان غير متساويتين بارتفاع 17 سم بدون درابزين، وأمامهما أرضية مرصوفة بالحصى الخشن.",
      navigationTip:
        "هذا المدخل غير مناسب للكرسي المتحرك بمفرده. ابحث عن مدخل جانبي مستوٍ أو اطلب المساعدة.",
      spokenText:
        "تحذير، يوجد عائق أمامك. الأرضية مرصوفة بالحصى غير المستوي تليها درجتان حجريتان بارتفاع سبعة عشر سنتيمتراً بدون درابزين. هذا المدخل غير مناسب للكراسي المتحركة.",
    },
    fallback: {
      extractedText:
        "الوضع التجريبي نشط (لا يوجد مفتاح GEMINI_API_KEY). عند التفعيل سيقرأ Gemini Vision جميع اللوحات والإعلانات تلقائياً.",
      obstacleSummary:
        "تم استلام الصورة بنجاح. يرجى الانتباه في وسط ترير إلى الحصى القديم والدرجات الصغيرة عند المداخل.",
      navigationTip:
        "أضف GEMINI_API_KEY في ملف .env.local لتفعيل التحليل الحي عبر Gemini 4 Hydrogen.",
      spokenText:
        "الوضع التجريبي نشط. تم استلام الصورة بنجاح. لتفعيل الوصف الفوري للعوائق واللوحات يرجى إضافة مفتاح جيميني.",
    },
  },
  en: {
    sign: {
      extractedText:
        "City of Trier – Construction Simeonstraße. Sidewalk closed until Dec 18. Barrier-free detour left via Glockenstraße (approx. 60 m).",
      obstacleSummary:
        "Metal construction barrier directly ahead blocking the right sidewalk, with a yellow 3 cm cable ramp in front.",
      navigationTip:
        "Turn left in about three meters and follow the smooth level side path toward Glockenstraße.",
      spokenText:
        "Attention, construction on Simeonstraße. The right sidewalk is closed with a barrier ahead. Please follow the step-free detour to the left via Glockenstraße.",
    },
    notice: {
      extractedText:
        "Trier City Hall – Citizens Office. Hours: Mon–Wed 08:00–16:00, Thu 08:00–18:00, Fri 08:00–12:30. Accessible elevator in the lobby on the right.",
      obstacleSummary:
        "Notice posted in a glass display beside the automatic sliding door. No tripping hazards detected.",
      navigationTip:
        "The step-free main door opens automatically. The voice-assisted elevator is immediately to your right.",
      spokenText:
        "Official notice at Trier City Hall Citizens Office. Open Monday to Wednesday 8 to 4, Thursday until 6, and Friday until 12:30. The accessible elevator is inside on the right.",
    },
    obstacle: {
      extractedText:
        "Old Town Historic Building Entrance (No ramp sign visible).",
      obstacleSummary:
        "Two uneven sandstone steps (approx. 17 cm high) with no handrail, preceded by rough historic cobblestones.",
      navigationTip:
        "Not independently passable by wheelchair or rollator. Check the side street for a level entrance or request assistance.",
      spokenText:
        "Warning, obstacle detected. Uneven cobblestones ahead followed by two 17 centimeter sandstone steps with no handrail. This entrance is not wheelchair accessible.",
    },
    fallback: {
      extractedText:
        "Demo mode active (no GEMINI_API_KEY configured). In live mode, Gemini Vision reads street signs and German notices automatically.",
      obstacleSummary:
        "Image received. Watch out for historic cobblestones and entrance steps in central Trier.",
      navigationTip:
        "Add GEMINI_API_KEY to .env.local to enable live Gemini 4 Hydrogen vision analysis.",
      spokenText:
        "Demo mode active. Image received successfully. Add a Gemini API key to enable live obstacle and sign descriptions.",
    },
  },
  uk: {
    sign: {
      extractedText:
        "Місто Трір – Дорожні роботи на Simeonstraße. Тротуар закрито до 18.12. Безбар'єрний обхід ліворуч через Glockenstraße (бл. 60 м).",
      obstacleSummary:
        "Попереду металева огорожа перекриває правий тротуар, перед нею жовтий кабельний місток заввишки 3 см.",
      navigationTip:
        "Поверніть ліворуч приблизно через три метри та прямуйте рівною бічною доріжкою до Glockenstraße.",
      spokenText:
        "Увага, дорожні роботи на вулиці Зімеонштрасе. Правий тротуар перекрито огорожею. Безбар'єрний обхід веде ліворуч через вулицю Глокенштрасе.",
    },
    notice: {
      extractedText:
        "Ратуша Тріра – Бюро обслуговування громадян. Години роботи: Пн–Ср 08:00–16:00, Чт 08:00–18:00, Пт 08:00–12:30. Доступний ліфт у фоє праворуч.",
      obstacleSummary:
        "Оголошення у скляній вітрині біля автоматичних розсувних дверей. Перешкод на вході не виявлено.",
      navigationTip:
        "Вхід без сходинок відкривається автоматично. Ліфт із голосовим супроводом розташований одразу праворуч.",
      spokenText:
        "Офіційне оголошення Ратуші Тріра. Години роботи: з понеділка по середу до шістнадцятої, у четвер до вісімнадцятої, у п'ятницю до дванадцятої тридцять. Доступний ліфт праворуч у фоє.",
    },
    obstacle: {
      extractedText:
        "Історичний вхід у Старому місті (вказівника пандуса не виявлено).",
      obstacleSummary:
        "Дві нерівні кам'яні сходинки (близько 17 см) без поручнів, перед ними груба історична бруківка.",
      navigationTip:
        "Цей вхід недоступний для самостійного проїзду на кріслі колісному. Перевірте бічну вулицю на наявність рівного входу.",
      spokenText:
        "Обережно, виявлено перешкоду. Попереду нерівна бруківка та дві кам'яні сходинки заввишки сімнадцять сантиметрів без поручнів. Вхід не пристосований для крісел колісних.",
    },
    fallback: {
      extractedText:
        "Демо-режим активний (ключ GEMINI_API_KEY не налаштовано). У живому режимі Gemini Vision автоматично розпізнає вивіски й оголошення.",
      obstacleSummary:
        "Зображення отримано. У центрі Тріра звертайте увагу на бруківку та сходинки біля входів.",
      navigationTip:
        "Додайте GEMINI_API_KEY у файл .env.local для аналізу зображень у реальному часі через Gemini 4 Hydrogen.",
      spokenText:
        "Демо-режим активний. Зображення успішно отримано. Для реального опису перешкод і знаків додайте ключ Gemini API.",
    },
  },
};

const LANGUAGE_NAME: Record<SupportedLocale, string> = {
  de: "German",
  ar: "Arabic",
  en: "English",
  uk: "Ukrainian",
};

function parseStructuredOutput(
  raw: string
): Omit<VisionAnalysisResponse, "mode"> {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as Partial<VisionAnalysisResponse>;
    if (parsed.extractedText || parsed.obstacleSummary || parsed.spokenText) {
      return {
        extractedText: parsed.extractedText ?? "—",
        obstacleSummary: parsed.obstacleSummary ?? "—",
        navigationTip: parsed.navigationTip ?? "—",
        spokenText:
          parsed.spokenText ??
          `${parsed.obstacleSummary ?? ""} ${parsed.extractedText ?? ""}`.trim(),
      };
    }
  } catch {
    // Fall back to plain text response
  }

  return {
    extractedText: "—",
    obstacleSummary: raw.trim(),
    navigationTip: "—",
    spokenText: raw.trim(),
  };
}

const MODE_INSTRUCTIONS: Record<VisionAnalysisMode, string> = {
  sign: "Focus on reading signs, official notices, opening hours, and directional labels accurately.",
  document:
    "Focus on reading letters, forms, or official documents completely and summarizing key dates, deadlines, and required actions.",
  surroundings:
    "Focus on describing the surrounding environment, obstacles, steps, curbs, doorways, lighting, and tactile cues.",
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      imageBase64?: string;
      mimeType?: string;
      demoPreset?: "sign" | "notice" | "obstacle";
      analysisMode?: VisionAnalysisMode;
      followUpQuestion?: string;
      previousSummary?: string;
      locale?: SupportedLocale;
    };

    const locale: SupportedLocale =
      body.locale && body.locale in DEMO_SCENES ? body.locale : "de";
    const analysisMode: VisionAnalysisMode =
      body.analysisMode && body.analysisMode in MODE_INSTRUCTIONS
        ? body.analysisMode
        : "sign";

    if (body.demoPreset && DEMO_SCENES[locale][body.demoPreset]) {
      const base = DEMO_SCENES[locale][body.demoPreset];
      if (body.followUpQuestion?.trim()) {
        const demoReply =
          locale === "de"
            ? `Demo-Antwort auf Ihre Rückfrage („${body.followUpQuestion.trim()}“): ${base.navigationTip}`
            : locale === "ar"
              ? `إجابة تجريبية على سؤالك («${body.followUpQuestion.trim()}»): ${base.navigationTip}`
              : locale === "uk"
                ? `Демо-відповідь на запитання («${body.followUpQuestion.trim()}»): ${base.navigationTip}`
                : `Demo follow-up answer (“${body.followUpQuestion.trim()}”): ${base.navigationTip}`;
        return NextResponse.json<VisionAnalysisResponse>({
          mode: "demo",
          ...base,
          followUpAnswer: demoReply,
          spokenText: demoReply,
        });
      }
      return NextResponse.json<VisionAnalysisResponse>({
        mode: "demo",
        ...base,
      });
    }

    if (!body.imageBase64 && !body.followUpQuestion?.trim()) {
      return NextResponse.json(
        { error: "No image or question provided" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const fallback = DEMO_SCENES[locale].fallback;
      if (body.followUpQuestion?.trim()) {
        const demoReply =
          locale === "de"
            ? `Demo-Antwort (kein GEMINI_API_KEY): ${body.previousSummary ?? fallback.navigationTip}`
            : `Demo follow-up (no GEMINI_API_KEY): ${body.previousSummary ?? fallback.navigationTip}`;
        return NextResponse.json<VisionAnalysisResponse>({
          mode: "demo",
          ...fallback,
          followUpAnswer: demoReply,
          spokenText: demoReply,
        });
      }
      return NextResponse.json<VisionAnalysisResponse>({
        mode: "demo",
        ...fallback,
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const targetLang = LANGUAGE_NAME[locale];
    const isFollowUp = Boolean(body.followUpQuestion?.trim());
    const prompt = isFollowUp
      ? `You are "KI-Sehhilfe" for "Barrierefreies Trier". Answer the user's follow-up question about the previously analyzed image in clear, concise ${targetLang}.
Previous context: ${body.previousSummary ?? ""}
User question: ${body.followUpQuestion?.trim()}
Reply EXCLUSIVELY as valid JSON: {"extractedText":"","obstacleSummary":"","navigationTip":"","spokenText":"Your clear direct answer in ${targetLang}","followUpAnswer":"Your clear direct answer in ${targetLang}"}`
      : `You are "KI-Sehhilfe" for the non-profit accessibility app "Barrierefreies Trier", assisting blind, visually impaired, and mobility-impaired people in Trier, Germany.
Analysis mode: ${analysisMode}. ${MODE_INSTRUCTIONS[analysisMode]}
Analyze the uploaded image and reply EXCLUSIVELY as a valid JSON object with these 4 fields written in clear, natural ${targetLang}:
{
  "extractedText": "Exact text read from signs, German notices, or documents (translated/explained in ${targetLang} if needed)",
  "obstacleSummary": "Clear description of steps, curbs, cobblestones, ramps, construction barriers, or doorways",
  "navigationTip": "Short practical guidance for safe navigation",
  "spokenText": "A natural 2-4 sentence summary in ${targetLang} ready to be spoken aloud via text-to-speech"
}`;

    const mimeType = body.mimeType || "image/jpeg";
    const base64Clean = body.imageBase64
      ? body.imageBase64.replace(/^data:[^;]+;base64,/, "")
      : "";

    let rawText = "";
    const aiAny = ai as unknown as {
      interactions?: {
        create: (args: unknown) => Promise<{ output_text?: string | null }>;
      };
      models?: {
        generateContent: (args: unknown) => Promise<{ text?: string }>;
      };
    };

    const parts: unknown[] = [{ type: "text", text: prompt }];
    if (base64Clean) {
      parts.push({ type: "image", data: base64Clean, mime_type: mimeType });
    }

    if (aiAny.interactions?.create) {
      const interaction = await aiAny.interactions.create({
        model: "gemini-4-hydrogen",
        input: parts,
      });
      rawText = interaction.output_text ?? "";
    } else if (aiAny.models?.generateContent) {
      const contentParts: unknown[] = [prompt];
      if (base64Clean) {
        contentParts.push({ inlineData: { data: base64Clean, mimeType } });
      }
      const res = await aiAny.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: contentParts,
      });
      rawText = res.text ?? "";
    }

    if (!rawText) {
      throw new Error("Empty model response");
    }

    const parsed = parseStructuredOutput(rawText);
    return NextResponse.json<VisionAnalysisResponse>({
      mode: "gemini",
      ...parsed,
      followUpAnswer: isFollowUp ? parsed.spokenText : undefined,
    });
  } catch (error) {
    console.error("[/api/vision] Error:", error);
    return NextResponse.json(
      { error: "Vision analysis failed" },
      { status: 500 }
    );
  }
}
