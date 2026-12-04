"use client"

import { deleteLineItem, retrieveCart, updateLineItem } from "@lib/data/cart"
import type { CartMode, DrawerColors } from "@lib/data/checkout-settings"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button } from "@modules/common/components/ui"
import Trash from "@modules/common/icons/trash"
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"

type CartUi = {
  mode: CartMode
  openDrawer: () => void
  // Texto e cores do botão de finalizar, iguais em todos os carrinhos.
  buttonText: string
  colors: DrawerColors
}

const CartUiContext = createContext<CartUi>({
  mode: "page",
  openDrawer: () => {},
  buttonText: "Finalizar compra",
  colors: { bg: "#FFFFFF", text: "#111111", buttonBg: "#111111", buttonText: "#FFFFFF", accent: "#111111" },
})

/** Modo do botão de compra e abertura da gaveta do carrinho. */
export const useCartUi = () => useContext(CartUiContext)

/** Quanto falta do subtotal para o frete grátis, com a barra de progresso. */
const FreeShippingBar = ({ subtotal, target, currency, accent }: { subtotal: number; target: number; currency: string; accent: string }) => {
  const remaining = Math.max(0, target - subtotal)
  const percent = Math.min(100, (subtotal / target) * 100)

  return (
    <div className="bg-ui-bg-subtle px-6 py-3">
      <p className="txt-small">
        {remaining > 0 ? (
          <>
            Faltam <strong>{convertToLocale({ amount: remaining, currency_code: currency })}</strong> para o frete grátis
          </>
        ) : (
          <strong>Você ganhou frete grátis!</strong>
        )}
      </p>
      <div className="bg-ui-border-base mt-2 h-1.5 w-full overflow-hidden rounded-full">
        <div className="h-full transition-all" style={{ width: `${percent}%`, background: accent }} />
      </div>
    </div>
  )
}

const CartDrawer = ({
  cart,
  freeShippingFrom,
  maxItemsPerOrder,
  colors,
  buttonText,
  loading,
  onClose,
  onChanged,
}: {
  cart: HttpTypes.StoreCart | null
  freeShippingFrom: number
  maxItemsPerOrder: number
  colors: DrawerColors
  buttonText: string
  loading: boolean
  onClose: () => void
  onChanged: () => void
}) => {
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const items = cart?.items ?? []
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const currency = cart?.currency_code ?? "brl"
  const atLimit = count >= maxItemsPerOrder

  // Cada alteração passa por aqui: erros aparecem na sacola, e a lista é recarregada depois.
  const runAction = async (action: () => Promise<unknown>) => {
    setActionError(null)
    setBusy(true)
    try {
      await action()
      notifyCartUpdated()
      onChanged()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Não foi possível alterar a sacola. Tente de novo.")
    } finally {
      setBusy(false)
    }
  }

  const changeQuantity = (lineId: string, quantity: number) => runAction(() => updateLineItem({ lineId, quantity }))
  const remove = (lineId: string) => runAction(() => deleteLineItem(lineId))

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button type="button" aria-label="Fechar sacola" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside
        role="dialog"
        aria-label="Sua sacola"
        className="relative flex h-full w-full max-w-[430px] flex-col shadow-xl"
        style={{ background: colors.bg, color: colors.text }}
      >
        <div className="flex items-start justify-between px-6 py-5">
          <div>
            <h2 className="txt-xlarge-plus">Sua sacola</h2>
            <p className="txt-small text-ui-fg-subtle">{count} {count === 1 ? "item" : "itens"}</p>
          </div>
          <button type="button" aria-label="Fechar" onClick={onClose}>
            <XMark />
          </button>
        </div>

        {cart && freeShippingFrom > 0 && (
          <FreeShippingBar subtotal={cart.item_subtotal ?? 0} target={freeShippingFrom} currency={currency} accent={colors.accent} />
        )}

        <div className="flex-1 overflow-y-auto px-6">
          {loading && <p className="txt-small text-ui-fg-subtle py-6">Carregando...</p>}
          {!loading && items.length === 0 && <p className="txt-small text-ui-fg-subtle py-6">Sua sacola está vazia.</p>}
          <ul className="flex flex-col divide-y">
            {items.map((item) => (
              <li key={item.id} className="flex gap-x-4 py-5">
                {item.thumbnail && <img src={item.thumbnail} alt="" className="h-24 w-24 shrink-0 rounded-md object-cover" />}
                <div className="flex flex-1 flex-col gap-y-2">
                  <div className="flex items-start justify-between gap-x-2">
                    <div className="flex flex-col">
                      <span className="txt-medium-plus">{item.product_title}</span>
                      {item.variant_title && <span className="txt-small text-ui-fg-subtle">{item.variant_title}</span>}
                    </div>
                    <button type="button" aria-label={`Remover ${item.product_title}`} disabled={busy} onClick={() => remove(item.id)}>
                      <Trash size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center overflow-hidden rounded-full border">
                      <button
                        type="button"
                        className="px-3 py-1"
                        disabled={busy || item.quantity <= 1}
                        onClick={() => changeQuantity(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="min-w-[24px] text-center">{item.quantity}</span>
                      <button
                        type="button"
                        className="px-3 py-1"
                        disabled={busy || atLimit}
                        onClick={() => changeQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <span className="txt-medium-plus">{convertToLocale({ amount: item.total ?? 0, currency_code: currency })}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-y-3 border-t px-6 py-5">
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <span className="txt-medium-plus">Subtotal</span>
              <span className="txt-small text-ui-fg-subtle">Frete calculado no checkout</span>
            </div>
            <span className="txt-xlarge-plus">{convertToLocale({ amount: cart?.item_subtotal ?? 0, currency_code: currency })}</span>
          </div>
          <LocalizedClientLink href="/checkout" onClick={onClose} className={items.length === 0 ? "pointer-events-none" : undefined}>
            <Button
              className="h-12 w-full"
              disabled={items.length === 0}
              style={{ background: colors.buttonBg, color: colors.buttonText }}
            >
              {buttonText}
            </Button>
          </LocalizedClientLink>
          <button type="button" onClick={onClose} className="txt-small-plus py-1 text-center">
            Continuar comprando
          </button>
          {actionError && (
            <p role="alert" className="txt-small text-center text-ui-fg-error">
              {actionError}
            </p>
          )}
          {atLimit && !actionError && (
            <p className="txt-small text-center text-ui-fg-subtle">Limite de {maxItemsPerOrder} itens por pedido.</p>
          )}
          <p className="txt-small text-ui-fg-subtle text-center">Pagamento seguro · Troca fácil em até 7 dias</p>
        </div>
      </aside>
    </div>
  )
}

/** Guarda o modo escolhido nas configurações e mostra a gaveta da sacola quando o modo for "drawer". */
export const CartUiProvider = ({
  mode,
  freeShippingFrom,
  maxItemsPerOrder,
  colors,
  buttonText,
  children,
}: {
  mode: CartMode
  freeShippingFrom: number
  maxItemsPerOrder: number
  colors: DrawerColors
  buttonText: string
  children: ReactNode
}) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cart, setCart] = useState<HttpTypes.StoreCart | null>(null)

  const loadCart = useCallback(() => {
    return retrieveCart()
      .then((c) => setCart(c))
      .catch(() => setCart(null))
  }, [])

  const openDrawer = useCallback(() => {
    setOpen(true)
    setLoading(true)
    loadCart().finally(() => setLoading(false))
  }, [loadCart])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <CartUiContext.Provider value={{ mode, openDrawer, buttonText, colors }}>
      {children}
      {open && (
        <CartDrawer
          cart={cart}
          freeShippingFrom={freeShippingFrom}
          maxItemsPerOrder={maxItemsPerOrder}
          colors={colors}
          buttonText={buttonText}
          loading={loading}
          onClose={() => setOpen(false)}
          onChanged={loadCart}
        />
      )}
    </CartUiContext.Provider>
  )
}
