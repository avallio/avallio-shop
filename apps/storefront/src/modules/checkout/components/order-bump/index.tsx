"use client"

import { addToCart, deleteLineItem } from "@lib/data/cart"
import type { CheckoutSettings } from "@lib/data/checkout-settings"
import { HttpTypes } from "@medusajs/types"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

/**
 * Oferta do Order bump: um cartão com botão que adiciona o produto ao pedido.
 * Clicar de novo remove a mesma linha. Na prévia do painel não altera o carrinho.
 */
/** Estilo da borda do cartão: pontilhada, contínua, sem linha ou só sombra. */
const borderOf = (style: string, color: string): React.CSSProperties =>
  style === "dashed" ? { borderStyle: "dashed", borderColor: color }
  : style === "none" ? { borderStyle: "none" }
  : style === "shadow" ? { borderStyle: "none", boxShadow: "0 10px 24px -12px rgba(0,0,0,0.35)" }
  : { borderStyle: "solid", borderColor: color }

const OrderBump = ({
  settings: s,
  cart,
  preview = false,
}: {
  settings: CheckoutSettings
  cart: HttpTypes.StoreCart
  preview?: boolean
}) => {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const line = (cart.items ?? []).find((i) => i.variant_id === s.orderBumpVariantId)
  const [checked, setChecked] = useState(Boolean(line))

  // Na prévia do painel a oferta aparece sempre; na loja, só com produto escolhido e, no escopo por produto, com um dos produtos no carrinho.
  const cartProductIds = (cart.items ?? []).map((i) => i.product_id ?? "")
  const triggered =
    s.orderBumpScope !== "product" || (s.orderBumpTriggers ?? []).some((t) => cartProductIds.includes(t.id))
  if (!s.orderBumpEnabled) return null
  if (!preview && (!s.orderBumpVariantId || !triggered)) return null

  const toggle = () => {
    const next = !checked
    setChecked(next)
    setError(null)
    if (preview) return
    startTransition(async () => {
      try {
        if (next) {
          await addToCart({
            variantId: s.orderBumpVariantId,
            quantity: 1,
            countryCode: cart.shipping_address?.country_code ?? "br",
          })
        } else if (line) {
          await deleteLineItem(line.id)
        }
        router.refresh()
      } catch (err) {
        setChecked(!next)
        setError(err instanceof Error ? err.message : String(err))
      }
    })
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-lg border-2 p-4"
      style={{ background: s.bumpBg, color: s.bumpTitleColor, ...borderOf(s.bumpBorderStyle, s.bumpBorder) }}
      data-testid="order-bump"
    >
      <span className="w-fit rounded bg-white px-2 py-0.5 text-[11px] font-bold tracking-wide" style={{ color: s.bumpTitleColor }}>
        {s.bumpBadgeText || "Você tem 1 oferta!"}
      </span>
      <div className="flex flex-col gap-1">
        <span className="text-[15px] font-semibold">{s.orderBumpTitle}</span>
        <span className="text-[13px] opacity-80">{s.orderBumpText}</span>
      </div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={checked}
        className="h-11 w-full rounded-md text-[14px] font-semibold transition-opacity disabled:opacity-60"
        style={{ background: s.bumpButtonBg, color: s.bumpButtonText }}
        data-testid="order-bump-button"
      >
        {checked ? "✓ Oferta adicionada" : s.orderBumpLabel}
      </button>
      {error && <span className="text-[12px] text-[#b91c1c]">{error}</span>}
    </div>
  )
}

export default OrderBump
