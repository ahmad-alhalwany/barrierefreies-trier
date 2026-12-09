export type AacCategoryId =
  | "behoerde"
  | "arzt"
  | "bus_bahn"
  | "einkaufen"
  | "notfall"
  | "smalltalk";

export const AAC_CATEGORY_ORDER: AacCategoryId[] = [
  "behoerde",
  "arzt",
  "bus_bahn",
  "einkaufen",
  "notfall",
  "smalltalk",
];

export interface CustomAacPhrase {
  id: string;
  category: AacCategoryId;
  text: string;
  label?: string;
  /** Optional openly licensed pictogram URL (e.g. ARASAAC CC BY-NC-SA). Empty if not configured. */
  pictogramUrl?: string;
  pictogramAttribution?: string;
  urgent?: boolean;
}

export const AAC_PHRASES_STORAGE_KEY = "barrierefreies-trier-aac-phrases-v1";
export const AAC_EMERGENCY_STORAGE_KEY = "barrierefreies-trier-aac-emergency-v1";

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isValidCategory(value: unknown): value is AacCategoryId {
  return (
    typeof value === "string" &&
    (AAC_CATEGORY_ORDER as string[]).includes(value)
  );
}

export function loadCustomAacPhrases(
  storage: StorageLike | null = getDefaultStorage()
): CustomAacPhrase[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(AAC_PHRASES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomAacPhrase =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CustomAacPhrase).id === "string" &&
        typeof (item as CustomAacPhrase).text === "string" &&
        (item as CustomAacPhrase).text.trim().length > 0 &&
        isValidCategory((item as CustomAacPhrase).category)
    );
  } catch {
    return [];
  }
}

export function saveCustomAacPhrases(
  phrases: CustomAacPhrase[],
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(AAC_PHRASES_STORAGE_KEY, JSON.stringify(phrases));
    return true;
  } catch {
    return false;
  }
}

export function addCustomAacPhrase(
  phrases: CustomAacPhrase[],
  input: {
    category: AacCategoryId;
    text: string;
    label?: string;
    urgent?: boolean;
  }
): CustomAacPhrase[] {
  const cleanedText = input.text.trim();
  if (!cleanedText) return phrases;
  const cleanedLabel = input.label?.trim();
  const next: CustomAacPhrase = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    category: input.category,
    text: cleanedText,
    label: cleanedLabel || undefined,
    urgent: input.urgent || input.category === "notfall",
  };
  return [...phrases, next];
}

export function updateCustomAacPhrase(
  phrases: CustomAacPhrase[],
  id: string,
  patch: Partial<Pick<CustomAacPhrase, "category" | "text" | "label" | "urgent">>
): CustomAacPhrase[] {
  return phrases.map((p) => {
    if (p.id !== id) return p;
    const nextText = patch.text !== undefined ? patch.text.trim() : p.text;
    if (!nextText) return p;
    const nextCategory = patch.category ?? p.category;
    return {
      ...p,
      category: nextCategory,
      text: nextText,
      label:
        patch.label !== undefined ? patch.label.trim() || undefined : p.label,
      urgent:
        patch.urgent !== undefined
          ? patch.urgent
          : nextCategory === "notfall"
            ? true
            : p.urgent,
    };
  });
}

export function deleteCustomAacPhrase(
  phrases: CustomAacPhrase[],
  id: string
): CustomAacPhrase[] {
  return phrases.filter((p) => p.id !== id);
}

export function reorderCustomAacPhrase(
  phrases: CustomAacPhrase[],
  id: string,
  direction: "up" | "down"
): CustomAacPhrase[] {
  const idx = phrases.findIndex((p) => p.id === id);
  if (idx === -1) return phrases;
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= phrases.length) return phrases;
  const copy = [...phrases];
  const [moved] = copy.splice(idx, 1);
  copy.splice(targetIdx, 0, moved);
  return copy;
}

export function loadEmergencyCardInfo(
  storage: StorageLike | null = getDefaultStorage()
): string {
  if (!storage) return "";
  try {
    return storage.getItem(AAC_EMERGENCY_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveEmergencyCardInfo(
  info: string,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(AAC_EMERGENCY_STORAGE_KEY, info.trim());
    return true;
  } catch {
    return false;
  }
}
