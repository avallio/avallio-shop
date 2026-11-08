import { createT } from "@lib/i18n/config"
import { setRequestLocale } from "@lib/i18n/server"
import { retrieveOrder } from "@lib/data/orders"
import OrderDetailsTemplate from "@modules/order/templates/order-details-template"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{ locale: string; id: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const order = await retrieveOrder(params.id).catch(() => null)

  if (!order) {
    notFound()
  }

  const t = createT(params.locale)

  return {
    title: `${t("Order")} #${order.display_id}`,
    description: t("View your order"),
  }
}

export default async function OrderDetailPage(props: Props) {
  setRequestLocale((await props.params).locale)
  const params = await props.params
  const order = await retrieveOrder(params.id).catch(() => null)

  if (!order) {
    notFound()
  }

  return <OrderDetailsTemplate order={order} />
}
