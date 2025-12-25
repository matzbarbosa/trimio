import type { Language, Translations } from "../types";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { pt } from "./pt";

export const translations: Record<Language, Translations> = {
  en,
  pt,
  es,
  it,
  fr,
  de,
};

export { de,en, es, fr, it, pt };
