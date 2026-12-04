"use client"

import { mergeCheckoutSettings, type CheckoutSettings } from "@lib/checkout/settings"
import type { CheckoutExtras } from "@lib/data/checkout-settings"
import { HttpTypes } from "@medusajs/types"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutShell, { LegalFooter } from "@modules/checkout/templates/checkout-shell"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import Testimonies from "@modules/checkout/components/testimonies"
import { useEffect, useState } from "react"

/** Mensagens trocadas com o painel do admin. Só o painel de origem é aceito. */
export const PREVIEW_DRAFT_MESSAGE = "checkout1-draft"
export const PREVIEW_READY_MESSAGE = "checkout1-ready"
export const PREVIEW_HEIGHT_MESSAGE = "checkout1-height"

type Props = {
  cart: HttpTypes.StoreCart
  shippingMethods: HttpTypes.StoreCartShippingOption[]
  paymentMethods: { id: string }[]
  savedSettings: CheckoutSettings
  extras: CheckoutExtras
  adminOrigin: string | null
}

/**
 * Checkout de exemplo que se atualiza sozinho com o rascunho do painel.
 * O rascunho chega por postMessage, então logos grandes não passam pela URL.
 */
const CheckoutPreview = ({ cart, shippingMethods, paymentMethods, savedSettings, extras, adminOrigin }: Props) => {
  const [settings, setSettings] = useState<CheckoutSettings>(savedSettings)
  const [onlyPayment, setOnlyPayment] = useState(false)
  const [focusFooter, setFocusFooter] = useState(false)

  useEffect(() => {
    if (!adminOrigin) return

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== adminOrigin) return
      const data = event.data
      if (!data || data.type !== PREVIEW_DRAFT_MESSAGE || typeof data.settings !== "object") return
      // O CSS extra não vai pelo painel: vale o que está salvo.
      setOnlyPayment(data.focus === "payment" || data.focus === "footer")
      setFocusFooter(data.focus === "footer")
      { const next = mergeCheckoutSettings(data.settings); setSettings({ ...next, storeName: next.storeName.trim() || savedSettings.storeName, customCss: savedSettings.customCss }) }
    }
    window.addEventListener("message", onMessage)

    // Avisa o painel que já pode mandar o rascunho (evita perder a primeira mensagem).
    if (window.parent !== window) {
      window.parent.postMessage({ type: PREVIEW_READY_MESSAGE }, adminOrigin)
    }

    // Informa a altura do conteúdo, para o painel ajustar o quadro sem espaço sobrando.
    const reportHeight = () => {
      if (window.parent === window) return
      // A página tem altura mínima de tela cheia; tirando-a, a altura medida é só a do conteúdo.
      const root = document.querySelector<HTMLElement>(".checkout-page")
      if (root) root.style.minHeight = "0"
      const height = Math.ceil(root ? root.getBoundingClientRect().height : document.body.scrollHeight)
      window.parent.postMessage({ type: PREVIEW_HEIGHT_MESSAGE, height }, adminOrigin)
    }
    const observer = new ResizeObserver(reportHeight)
    observer.observe(document.body)
    reportHeight()

    return () => {
      window.removeEventListener("message", onMessage)
      observer.disconnect()
    }
  }, [adminOrigin, savedSettings.customCss])

  return (
    <CheckoutShell settings={settings} chromeless={onlyPayment}>
      <div className="mx-auto grid w-full max-w-[1100px] grid-cols-1 small:grid-cols-2 small:px-6">
        {!onlyPayment && (
        <div className="bg-[var(--checkout-summary-bg)] small:hidden">
          <CheckoutSummary cart={cart} variant="mobile" settings={settings} />
        </div>
        )}
        <main className="w-full px-4 pb-12 pt-6 small:justify-self-end small:max-w-[580px] small:px-0 small:pb-20 small:pr-10 small:pt-12 xlarge:pr-14">
          <CheckoutForm
            cart={cart}
            customer={null}
            shippingMethods={shippingMethods}
            paymentMethods={paymentMethods}
            settings={settings}
            extras={extras}
            preview
            onlyPayment={onlyPayment}
          />
        </main>
        {!onlyPayment && (
        <aside className="hidden w-full pt-12 small:block small:pl-10 xlarge:pl-14">
          <div className="sticky top-8 small:ml-auto small:max-w-[480px]">
            <CheckoutSummary cart={cart} variant="desktop" settings={settings} />
            <Testimonies proofs={extras.proofs} cart={cart} className="mt-8" />
          </div>
        </aside>
        )}
      </div>
      {(!onlyPayment || focusFooter) && <LegalFooter legal={extras.legal} settings={settings} />}
    </CheckoutShell>
  )
}

export default CheckoutPreview
