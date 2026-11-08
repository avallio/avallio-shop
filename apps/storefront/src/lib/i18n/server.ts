import { cache } from "react"
import { BACKEND_LOCALES, createT, isLocale, Locale } from "./config"

// Static pages can't read cookies or headers, so each page and layout stores
// the locale from its URL here for the components it renders.
const getStore = cache((): { locale?: Locale } => ({}))

export const setRequestLocale = (locale: string) => {
  if (isLocale(locale)) {
    getStore().locale = locale
  }
}

export const getRequestBackendLocale = () => {
  const { locale } = getStore()
  return locale ? BACKEND_LOCALES[locale] : null
}

export const getT = () => createT(getStore().locale)
