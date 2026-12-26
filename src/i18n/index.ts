import { ar } from "./ar";
import { es } from "./es";
import { fr } from "./fr";

export type Lang = "en" | "hi" | "es" | "fr" | "ar";
export const LANGS: Array<[Lang, string]> = [
  ["en", "English"],
  ["hi", "हिन्दी"],
  ["es", "Español"],
  ["fr", "Français"],
  ["ar", "العربية"],
];
const DICT: Partial<Record<Lang, Record<string, string>>> = { es, fr, ar };

/** Text for a language: Hindi has its own string; Spanish, French and Arabic are looked up by the English text. */
export function tr(lang: Lang, en: string, hi?: string): string {
  if (lang === "hi") return hi ?? en;
  if (lang === "en") return en;
  return DICT[lang]?.[en] ?? en;
}
export const isRtl = (lang: Lang) => lang === "ar";
/** Browser speech code for reading aloud. */
export const speechCode = (lang: Lang, accent: string) => ({ hi: "hi-IN", es: "es-ES", fr: "fr-FR", ar: "ar-SA", en: accent })[lang];
