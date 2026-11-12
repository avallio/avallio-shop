import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { retrieveOrder } from "@lib/data/orders"
import { getCheckoutExtras } from "@lib/data/checkout-settings"
import OrderCompletedTemplate from "@modules/order/templates/order-completed-template"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{ locale: string; id: string }>
}
export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Order Confirmed"),
    description: t("You purchase was successful"),
  }
}

export default async function OrderConfirmedPage(props: Props) {
  setRequestLocale((await props.params).locale)
  const params = await props.params
  const order = await retrieveOrder(params.id).catch(() => null)

  if (!order) {
    return notFound()
  }

  // Script da página de obrigado (Scripts e meta tags).
  const { thankYouScript } = await getCheckoutExtras()

  return (
    <>
      <OrderCompletedTemplate order={order} />
      {thankYouScript && <script dangerouslySetInnerHTML={{ __html: thankYouScript }} />}
    </>
  )
}
