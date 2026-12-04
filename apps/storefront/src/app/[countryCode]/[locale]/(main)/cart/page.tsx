import { setRequestLocale } from "@lib/i18n/server"
import { createT } from "@lib/i18n/config"
import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import CartTemplate from "@modules/cart/templates"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const t = createT((await props.params).locale)

  return {
    title: t("Cart"),
    description: t("View your cart"),
  }
}

export default async function Cart(props: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await props.params).locale)
  const cart = await retrieveCart().catch((error) => {
    console.error(error)
    return notFound()
  })

  const customer = await retrieveCustomer()

  // -mb-14 anula a margem de 56px do rodapé Mova, que ficava sem fundo branco.
  return (
    <div className="-mb-14">
      <CartTemplate cart={cart} customer={customer} />
    </div>
  )
}
