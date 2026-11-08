"use client"

import { useParams } from "next/navigation"
import { createT, getDefaultLocale, isLocale } from "./config"

export const useLocale = () => {
  const { locale, countryCode } = useParams()
  return isLocale(locale) ? locale : getDefaultLocale(countryCode as string)
}

export const useT = () => createT(useLocale())
