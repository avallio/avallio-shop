import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getRegion } from "@lib/data/regions"
import StoreTemplate from "@modules/store/templates"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Store"),
    description: t("Explore all of our products."),
  }
}

export default async function StorePage(props: {
  params: Promise<{ locale: string; countryCode: string }>
}) {
  setRequestLocale((await props.params).locale)
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  return <StoreTemplate currencyCode={region.currency_code} />
}
