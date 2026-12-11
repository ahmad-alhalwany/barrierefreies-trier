import type { Locale } from "@/i18n/types";

/**
 * Human-readable OpenStreetMap surface=* labels for route instructions.
 * Raw tags stay out of the spoken/visible sentence (optional title tooltip only).
 */
const SURFACE_LABELS: Record<Locale, Record<string, string>> = {
  de: {
    asphalt: "Asphalt",
    paving_stones: "Pflastersteine",
    "concrete:plates": "Betonplatten",
    concrete: "Beton",
    sett: "Kopfsteinpflaster",
    cobblestone: "Kopfsteinpflaster",
    unhewn_cobblestone: "unbehauenes Kopfsteinpflaster",
    compacted: "verdichtet",
    gravel: "Schotter",
    fine_gravel: "Feinschotter",
    pebblestone: "Kiesel",
    ground: "Erdweg",
    dirt: "Erdweg",
    earth: "Erdweg",
    grass: "Gras",
    sand: "Sand",
    wood: "Holz",
    metal: "Metall",
    paved: "befestigt",
    unpaved: "unbefestigt",
    stone: "Stein",
    mosaic: "Mosaikpflaster",
    brick: "Ziegel",
    tartan: "Tartan",
    artificial_turf: "Kunstrasen",
  },
  en: {
    asphalt: "asphalt",
    paving_stones: "paving stones",
    "concrete:plates": "concrete plates",
    concrete: "concrete",
    sett: "cobblestones",
    cobblestone: "cobblestones",
    unhewn_cobblestone: "rough cobblestones",
    compacted: "compacted",
    gravel: "gravel",
    fine_gravel: "fine gravel",
    pebblestone: "pebbles",
    ground: "dirt path",
    dirt: "dirt path",
    earth: "dirt path",
    grass: "grass",
    sand: "sand",
    wood: "wood",
    metal: "metal",
    paved: "paved",
    unpaved: "unpaved",
    stone: "stone",
    mosaic: "mosaic paving",
    brick: "brick",
    tartan: "tartan",
    artificial_turf: "artificial turf",
  },
  ar: {
    asphalt: "أسفلت",
    paving_stones: "حجارة رصف",
    "concrete:plates": "بلاطات خرسانية",
    concrete: "خرسانة",
    sett: "حصى مرصوف",
    cobblestone: "حصى مرصوف",
    unhewn_cobblestone: "حصى خشن",
    compacted: "مدموك",
    gravel: "حصى",
    fine_gravel: "حصى ناعم",
    pebblestone: "حصى صغير",
    ground: "طريق ترابي",
    dirt: "طريق ترابي",
    earth: "طريق ترابي",
    grass: "عشب",
    sand: "رمل",
    wood: "خشب",
    metal: "معدن",
    paved: "ممهّد",
    unpaved: "غير ممهّد",
    stone: "حجر",
    mosaic: "فسيفساء",
    brick: "طوب",
    tartan: "تارتان",
    artificial_turf: "عشب صناعي",
  },
  uk: {
    asphalt: "асфальт",
    paving_stones: "бруківка",
    "concrete:plates": "бетонні плити",
    concrete: "бетон",
    sett: "бруківка",
    cobblestone: "бруківка",
    unhewn_cobblestone: "груба бруківка",
    compacted: "утрамбовано",
    gravel: "щебінь",
    fine_gravel: "дрібний щебінь",
    pebblestone: "галька",
    ground: "ґрунтова стежка",
    dirt: "ґрунтова стежка",
    earth: "ґрунтова стежка",
    grass: "трава",
    sand: "пісок",
    wood: "дерево",
    metal: "метал",
    paved: "з твердим покриттям",
    unpaved: "без твердого покриття",
    stone: "камінь",
    mosaic: "мозаїчне покриття",
    brick: "цегла",
    tartan: "тартан",
    artificial_turf: "штучна трава",
  },
};

function humanizeSurfaceKey(raw: string): string {
  return raw.replace(/_/g, " ").replace(/:/g, " ");
}

/** Localized surface label; falls back to spaced words (never leaves snake_case). */
export function translateOsmSurface(
  raw: string | undefined,
  locale: Locale
): string | undefined {
  if (!raw) return undefined;
  const key = raw.trim().toLowerCase();
  if (!key) return undefined;
  const table = SURFACE_LABELS[locale];
  if (table[key]) return table[key];
  const base = key.split(":")[0];
  if (base && table[base]) return table[base];
  return humanizeSurfaceKey(key);
}
