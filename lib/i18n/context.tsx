"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";

import { translations } from "./locales";
import {
  DEFAULT_LANGUAGE,
  type Language,
  LANGUAGES,
  type Translations,
} from "./types";

const STORAGE_KEY = "trimio-language";

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  languages: typeof LANGUAGES;
  isLoading: boolean;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

function getDeviceLanguage(): Language {
  if (typeof navigator === "undefined") return DEFAULT_LANGUAGE;

  const browserLang = navigator.language.toLowerCase();

  if (browserLang.startsWith("pt")) return "pt";
  if (browserLang.startsWith("es")) return "es";
  if (browserLang.startsWith("it")) return "it";
  if (browserLang.startsWith("fr")) return "fr";
  if (browserLang.startsWith("de")) return "de";

  return DEFAULT_LANGUAGE;
}

function getStoredLanguage(): Language | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored in translations) {
      return stored as Language;
    }
  } catch {
    // localStorage may not be available
  }
  return null;
}

function getInitialLanguage(): Language {
  const stored = getStoredLanguage();
  if (stored) return stored;

  const deviceLang = getDeviceLanguage();
  storeLanguage(deviceLang);
  return deviceLang;
}

function storeLanguage(lang: Language): void {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, lang);
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window === "undefined") return DEFAULT_LANGUAGE;
    return getInitialLanguage();
  });
  const [isLoading] = useState(() => typeof window === "undefined");

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    storeLanguage(lang);
  }, []);

  const t = translations[language];

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        t,
        languages: LANGUAGES,
        isLoading,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

export function useTranslation() {
  const { t, language } = useI18n();
  return { t, language };
}
