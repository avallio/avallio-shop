import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { getT } from "@lib/i18n/server"
import { Metadata } from "next"
import { notFound } from "next/navigation"

import AddressBook from "@modules/account/components/address-book"

import { getRegion } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Addresses"),
    description: t("View your addresses"),
  }
}

export default async function Addresses(props: {
  params: Promise<{ locale: string; countryCode: string }>
}) {
  setRequestLocale((await props.params).locale)
  const t = getT()
  const params = await props.params
  const { countryCode } = params
  const customer = await retrieveCustomer()
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-4">
        <h1 className="text-2xl-semi">{t("Shipping Addresses")}</h1>
        <p className="text-base-regular">
          {t("View and update your shipping addresses, you can add as many as you like. Saving your addresses will make them available during checkout.")}
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
