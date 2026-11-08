"use client"

import { BACKEND_LOCALES } from "@lib/i18n/config"
import { useLocale } from "@lib/i18n/client"
import { useEffect } from "react"

// The root layout has no access to the locale, so <html lang> is set here.
const DocumentLang = () => {
  const locale = useLocale()

  useEffect(() => {
    document.documentElement.lang = BACKEND_LOCALES[locale]
  }, [locale])

  return null
}

export default DocumentLang
