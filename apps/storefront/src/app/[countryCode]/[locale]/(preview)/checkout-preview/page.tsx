import { getCheckoutSettings, getCheckoutExtras, getStoreName } from "@lib/data/checkout-settings"
import { listProducts } from "@lib/data/products"
import { setRequestLocale } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import CheckoutPreview from "@modules/checkout/templates/checkout-preview"
import { Metadata } from "next"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Prévia do checkout",
  robots: { index: false, follow: false },
}

const address = {
  first_name: "Maria",
  last_name: "da Silva",
  phone: "(11) 99999-8888",
  address_1: "Avenida Paulista, 1000",
  address_2: "",
  company: "Bela Vista",
  postal_code: "01310-100",
  city: "São Paulo",
  province: "SP",
  country_code: "br",
}

// Carrinho de exemplo: a prévia nunca toca no carrinho nem nos pedidos de verdade.
/** Carrinho de exemplo montado com produtos reais da loja. Nunca toca em pedidos. */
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
    email: "maria@exemplo.com",
    metadata: { cpf: "52998224725" },
    shipping_address: address,
    billing_address: address,
    shipping_methods: [{ id: "sm_preview", shipping_option_id: "so_free", name: "Correios", amount: 0 }],
    promotions: [],
    items,
    item_subtotal: subtotal,
    discount_total: subtotal - total,
    shipping_subtotal: 0,
    tax_total: 0,
    total,
    original_total: subtotal,
  } as unknown as HttpTypes.StoreCart
}

const shippingMethods = [
  { id: "so_free", name: "Correios - 4 a 9 dias úteis", price_type: "flat", amount: 0 },
  { id: "so_express", name: "Entrega Expressa - 2 dias úteis", price_type: "flat", amount: 40 },
] as unknown as HttpTypes.StoreCartShippingOption[]

const paymentMethods = [{ id: "pp_stripe_stripe" }, { id: "pp_preview_pix" }, { id: "pp_preview_boleto" }]

// Só aceita a origem do painel (ex.: http://localhost:9000), igual à prévia do tema.
const originOf = (value: string) => (/^https?:\/\/[^/]+$/.test(value) ? value : null)

/**
 * O checkout de verdade com dados de exemplo, para o painel "Checkout" mostrar o resultado.
 * O rascunho do painel chega por mensagem; sem painel, mostra o que está salvo.
 */
export default async function CheckoutPreviewPage(props: {
  params: Promise<{ locale: string; countryCode: string }>
  searchParams: Promise<{ origin?: string }>
}) {
  const params = await props.params
  setRequestLocale(params.locale)
  const { origin = "" } = await props.searchParams

  const [saved, extras, storeName, productList] = await Promise.all([
    getCheckoutSettings(),
    getCheckoutExtras(),
    getStoreName(),
    listProducts({ countryCode: params.countryCode, queryParams: { limit: 2 } }).catch(() => null),
  ])
  const cart = buildCart(productList?.response.products ?? [])
  const savedSettings = { ...saved, storeName: saved.storeName.trim() || storeName }
  // DADOS DE TESTE (só na prévia): remover quando a aba Dados da loja estiver preenchida.
  const legalForTest = {
    ...extras.legal,
    taxId: extras.legal.taxId || "00.000.000/0001-00",
    address: extras.legal.address || "Rua de Teste, 123 - São Paulo/SP",
  }

  return (
    <CheckoutPreview
      cart={cart}
      shippingMethods={shippingMethods}
      paymentMethods={paymentMethods}
      savedSettings={savedSettings}
      extras={{ ...extras, legal: legalForTest }}
      adminOrigin={originOf(origin)}
    />
  )
}
