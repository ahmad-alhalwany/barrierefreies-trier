import { ar } from "./dictionaries/ar";
import { de } from "./dictionaries/de";
import { en } from "./dictionaries/en";
import { uk } from "./dictionaries/uk";
import type { Dictionary, Locale } from "./types";

export const DICTIONARIES: Record<Locale, Dictionary> = {
  de,
  ar,
  en,
  uk,
};

export const SUPPORTED_LOCALES: { code: Locale; label: string; nativeLabel: string }[] = [
  { code: "de", label: "German", nativeLabel: "DE" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية" },
  { code: "en", label: "English", nativeLabel: "EN" },
  { code: "uk", label: "Ukrainian", nativeLabel: "УКР" },
];

export type { Dictionary, Locale };
