"use client"

import type { CartSettings } from "@lib/data/checkout-settings"
import { HttpTypes } from "@medusajs/types"
import CartTemplate from "@modules/cart/templates"
import { useEffect, useState } from "react"

/** Mensagens trocadas com o painel do admin. Só o painel de origem é aceito. */
export const CART_PREVIEW_DRAFT_MESSAGE = "cart1-draft"
export const CART_PREVIEW_READY_MESSAGE = "cart1-ready"

type Props = {
  cart: HttpTypes.StoreCart
  savedSettings: CartSettings
  adminOrigin: string | null
}

const isHexColor = (value: unknown): value is string => typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value)

/** Carrinho de exemplo que se atualiza sozinho com o rascunho do painel. */
const CartPreviewFrame = ({ cart, savedSettings, adminOrigin }: Props) => {
  const [settings, setSettings] = useState<CartSettings>(savedSettings)

  useEffect(() => {
    if (!adminOrigin) return

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== adminOrigin) return
      const data = event.data
      if (!data || data.type !== CART_PREVIEW_DRAFT_MESSAGE || typeof data.settings !== "object") return
      setSettings({
        cartMode: ["page", "drawer", "checkout", "dropdown"].includes(data.settings.cartMode) ? data.settings.cartMode : "page",
        freeShippingFrom: typeof data.settings.freeShippingFrom === "number" ? data.settings.freeShippingFrom : 0,
        buttonText: typeof data.settings.buttonText === "string" && data.settings.buttonText.trim() ? data.settings.buttonText.trim() : savedSettings.buttonText,
        drawerColors: {
          ...savedSettings.drawerColors,
          ...(isHexColor(data.settings.drawerColors?.buttonBg) && { buttonBg: data.settings.drawerColors.buttonBg }),
          ...(isHexColor(data.settings.drawerColors?.buttonText) && { buttonText: data.settings.drawerColors.buttonText }),
        },
        showShippingCalcInCart: data.settings.showShippingCalcInCart === true,
        maxItemsPerOrder: Number.isInteger(data.settings.maxItemsPerOrder) ? data.settings.maxItemsPerOrder : savedSettings.maxItemsPerOrder,
      })
    }
    window.addEventListener("message", onMessage)

    // Avisa o painel que já pode mandar o rascunho (evita perder a primeira mensagem).
    if (window.parent !== window) {
      window.parent.postMessage({ type: CART_PREVIEW_READY_MESSAGE }, adminOrigin)
    }
    return () => window.removeEventListener("message", onMessage)
  }, [adminOrigin, savedSettings])

  return <CartTemplate cart={cart} customer={null} cartSettings={settings} preview />
}

export default CartPreviewFrame
