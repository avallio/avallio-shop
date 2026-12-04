import { es } from "./es"
import { pt } from "./pt"

export const LOCALES = ["en", "es", "pt"] as const
export type Locale = (typeof LOCALES)[number]

// Language codes used by the Avallio backend for each URL locale.
export const BACKEND_LOCALES: Record<Locale, string> = {
  en: "en-US",
  es: "es-AR",
  pt: "pt-BR",
}

const DICTIONARIES: Partial<Record<Locale, Record<string, string>>> = {
  es,
  pt,
}

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.includes(value as Locale)

// A loja é brasileira (região br), então o padrão é português.
export const getDefaultLocale = (countryCode?: string): Locale =>
  countryCode?.toLowerCase() === "br" ? "pt" : "en"

export const getLocaleFromBackendCode = (code?: string | null) =>
  LOCALES.find((locale) => BACKEND_LOCALES[locale] === code)

// The English text is the key, so English needs no dictionary.
export const createT = (locale: unknown) => (text: string) =>
  (isLocale(locale) && DICTIONARIES[locale]?.[text]) || text
