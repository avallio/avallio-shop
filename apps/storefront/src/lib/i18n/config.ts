import { pt } from "./pt"

export const LOCALES = ["pt", "en"] as const
export type Locale = (typeof LOCALES)[number]

// Language codes used by the Medusa backend for each URL locale.
export const BACKEND_LOCALES: Record<Locale, string> = {
  pt: "pt-BR",
  en: "en-US",
}

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.includes(value as Locale)

export const getDefaultLocale = (_countryCode?: string): Locale => {
  void _countryCode
  return "pt"
}

export const getLocaleFromBackendCode = (code?: string | null) =>
  LOCALES.find((locale) => BACKEND_LOCALES[locale] === code)

// The English text is the key, so English needs no dictionary.
export const createT = (locale: unknown) => (text: string) =>
  locale === "pt" ? pt[text] ?? text : text
