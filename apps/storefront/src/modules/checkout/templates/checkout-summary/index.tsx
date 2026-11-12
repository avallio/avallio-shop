"use client"

import { useT } from "@lib/i18n/client"
import { convertToLocale } from "@lib/util/money"
import { ChevronDownMini } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import Coupon from "@modules/checkout/components/coupon"
import type { CheckoutSettings } from "@lib/data/checkout-settings"
import LineItemPrice from "@modules/common/components/line-item-price"
import { clx } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import { useEffect, useState } from "react"

const Money = ({ amount, code }: { amount: number; code: string }) =>
  <>{convertToLocale({ amount, currency_code: code })}</>

const Items = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const items = [...(cart.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )
  return (
    <ul className="flex flex-col gap-4" data-testid="items-table">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3" data-testid="product-row">
          <div className="relative w-16 shrink-0">
            <Thumbnail thumbnail={item.thumbnail} images={item.variant?.product?.images} size="square" className="!p-1 !shadow-none !rounded-lg border border-[#e6e6e6] bg-white" />
            <span className="absolute -right-2 -top-2 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#111111] px-1.5 text-[11px] font-semibold text-white">
              {item.quantity}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium leading-snug text-[#111111]" data-testid="product-title">
              {item.product_title}
            </p>
            {item.variant_title && item.variant_title !== "Default variant" && (
              <p className="text-[12px] text-[#707070]">{item.variant_title}</p>
            )}
          </div>
          <div className="text-[13px]">
            <LineItemPrice item={item} style="tight" currencyCode={cart.currency_code} />
          </div>
        </li>
      ))}
    </ul>
  )
}

const Totals = ({ cart, settings }: { cart: HttpTypes.StoreCart; settings: CheckoutSettings }) => {
  const t = useT()
  const code = cart.currency_code
  const hasShipping = (cart.shipping_methods?.length ?? 0) > 0
  const hasAddress = !!cart.shipping_address?.postal_code
  const discount = cart.discount_total ?? 0
  const taxes = cart.tax_total ?? 0

  return (
    <div className="flex flex-col gap-2 text-[14px]">
      <div className="flex justify-between">
        <span>{t("Subtotal")}</span>
        <span data-testid="cart-subtotal" data-value={cart.item_subtotal ?? 0}>
          <Money amount={cart.item_subtotal ?? 0} code={code} />
        </span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between">
          <span>{t("Discount")}</span>
          <span className="text-[var(--discount-color)]" data-testid="cart-discount" data-value={discount}>
            - <Money amount={discount} code={code} />
          </span>
        </div>
      )}
      <div className="flex justify-between">
        <span>{t("Shipping")}</span>
        <span className="text-right text-[#707070]" data-testid="cart-shipping" data-value={cart.shipping_subtotal ?? 0}>
          {hasShipping ? (
            <span className="text-[#111111]"><Money amount={cart.shipping_subtotal ?? 0} code={code} /></span>
          ) : hasAddress ? (
            t("Choose a shipping method")
          ) : (
            t("Enter shipping address")
          )}
        </span>
      </div>
      {taxes > 0 && (
        <div className="flex justify-between">
          <span>{t("Taxes")}</span>
          <span data-testid="cart-taxes" data-value={taxes}><Money amount={taxes} code={code} /></span>
        </div>
      )}
      <div className="mt-2 flex items-baseline justify-between">
        <span className="text-[18px] font-semibold">{t("Total")}</span>
        <span className="flex items-baseline gap-2">
          <span className="text-[11px] uppercase text-[#707070]">{code}</span>
          <span className="text-[20px] font-semibold text-[var(--total-color)]" data-testid="cart-total" data-value={cart.total ?? 0}>
            <Money amount={cart.total ?? 0} code={code} />
          </span>
        </span>
      </div>
      {discount > 0 && settings.showSavings && (
        <p className="text-[12px] font-semibold uppercase tracking-wide">
          {t("Total savings")} <Money amount={discount} code={code} />
        </p>
      )}
    </div>
  )
}

const Body = ({ cart, settings }: { cart: HttpTypes.StoreCart; settings: CheckoutSettings }) => (
  <div className="flex flex-col gap-6 text-[var(--summary-text)]">
    <Items cart={cart} />
    {settings.showCoupon && <Coupon cart={cart} />}
    <Totals cart={cart} settings={settings} />
  </div>
)

const CheckoutSummary = ({
  cart,
  variant,
  settings,
}: {
  cart: HttpTypes.StoreCart
  variant: "mobile" | "desktop"
  settings: CheckoutSettings
}) => {
  const t = useT()
  const [open, setOpen] = useState(settings.summaryOpen)
  // Acompanha a configuração ao vivo (prévia do painel): trocar a opção muda o resumo na hora.
  useEffect(() => setOpen(settings.summaryOpen), [settings.summaryOpen])

  if (variant === "desktop") {
    return <Body cart={cart} settings={settings} />
  }

  const original = cart.original_total ?? 0
  const total = cart.total ?? 0

  return (
    <div className="px-4 py-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between"
        data-testid="toggle-order-summary"
      >
        <span className="flex items-center gap-1 text-[14px] text-[var(--checkout-accent)]">
          {open ? t("Hide order summary") : t("Show order summary")}
          <ChevronDownMini className={clx("transition-transform", { "rotate-180": open })} />
        </span>
        <span className="flex flex-col items-end">
          {original > total && (
            <span className="text-[12px] text-[#707070] line-through">
              <Money amount={original} code={cart.currency_code} />
            </span>
          )}
          <span className="text-[18px] font-semibold">
            <Money amount={total} code={cart.currency_code} />
          </span>
        </span>
      </button>
      {open && (
        <div className="mt-5">
          <Body cart={cart} settings={settings} />
        </div>
      )}
    </div>
  )
}

export default CheckoutSummary
