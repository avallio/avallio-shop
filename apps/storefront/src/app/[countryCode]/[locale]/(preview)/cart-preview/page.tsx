import { getCartSettings } from "@lib/data/checkout-settings"
import { listProducts } from "@lib/data/products"
import { setRequestLocale } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import CartPreviewFrame from "@modules/cart/templates/preview-frame"
import { Metadata } from "next"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Prévia do carrinho",
  robots: { index: false, follow: false },
}

// Só aceita a origem do painel (ex.: http://localhost:9000), igual à prévia do checkout.
const originOf = (value: string) => (/^https?:\/\/[^/]+$/.test(value) ? value : null)

/** Carrinho de exemplo montado com produtos reais da loja. Nunca toca em pedidos nem no carrinho de verdade. */
const buildCart = (products: HttpTypes.StoreProduct[]): HttpTypes.StoreCart => {
  const items = products.slice(0, 2).map((p, i) => {
    const v = p.variants?.[0]
    const unit = v?.calculated_price?.calculated_amount ?? 0
    const original = v?.calculated_price?.original_amount ?? unit
    const qty = i === 0 ? 1 : 2
    return {
      id: `item_${i}`,
      product_id: p.id,
      product_handle: p.handle,
      variant_id: v?.id,
      product_title: p.title,
      variant_title: v?.title ?? "",
      quantity: qty,
      thumbnail: p.thumbnail ?? null,
      created_at: `2026-01-0${2 - i}`,
      total: unit * qty,
      original_total: original * qty,
    }
  })
  const subtotal = items.reduce((sum, it) => sum + it.original_total, 0)
  const total = items.reduce((sum, it) => sum + it.total, 0)
  return {
    id: "cart_preview",
    currency_code: "brl",
    region: { id: "reg_preview", currency_code: "brl", countries: [{ iso_2: "br" }] },
    shipping_address: { country_code: "br" },
    items,
    item_subtotal: subtotal,
    discount_total: subtotal - total,
    shipping_subtotal: 0,
    tax_total: 0,
    total,
    original_total: subtotal,
  } as unknown as HttpTypes.StoreCart
}

/** O carrinho de verdade com dados de exemplo, para o painel "Carrinho" mostrar o resultado. */
export default async function CartPreviewPage(props: {
  params: Promise<{ locale: string; countryCode: string }>
  searchParams: Promise<{ origin?: string }>
}) {
  const params = await props.params
  setRequestLocale(params.locale)
  const { origin = "" } = await props.searchParams

  const [savedSettings, productList] = await Promise.all([
    getCartSettings(),
    listProducts({ countryCode: params.countryCode, queryParams: { limit: 2 } }).catch(() => null),
  ])

  return (
    <CartPreviewFrame
      cart={buildCart(productList?.response.products ?? [])}
      savedSettings={savedSettings}
      adminOrigin={originOf(origin)}
    />
  )
}
