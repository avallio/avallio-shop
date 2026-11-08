import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { Metadata } from "next"

import Overview from "@modules/account/components/overview"
import { notFound } from "next/navigation"
import { retrieveCustomer } from "@lib/data/customer"
import { listOrders } from "@lib/data/orders"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Account"),
    description: t("Overview of your account activity."),
  }
}

export default async function OverviewTemplate(props: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await props.params).locale)
  const customer = await retrieveCustomer().catch(() => null)
  const orders = (await listOrders().catch(() => null)) || null

  if (!customer) {
    notFound()
  }

  return <Overview customer={customer} orders={orders} />
}
