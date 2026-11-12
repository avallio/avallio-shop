import { sdk } from "@lib/config"
import { CHECKOUT_DEFAULTS, mergeCheckoutSettings, type CheckoutSettings } from "@lib/checkout/settings"

export type { CheckoutSettings } from "@lib/checkout/settings"
export { CHECKOUT_DEFAULTS, mergeCheckoutSettings } from "@lib/checkout/settings"

export const getCheckoutSettings = async (): Promise<CheckoutSettings> => {
  return sdk.client
    .fetch<{ settings: Record<string, Record<string, unknown>> }>("/store/checkout-settings", {
      method: "GET",
      next: { revalidate: 30 },
    })
    .then(({ settings }) => mergeCheckoutSettings(settings["checkout-1:v1"]))
    .catch(() => CHECKOUT_DEFAULTS)
}

/** Configurações compartilhadas com o Checkout 2.0 (provas sociais, regras, redirecionamento, scripts e dados da loja). */
export interface CheckoutExtras {
  proofs: unknown
  deliveryNote: string
  boletoNote: string
  redirect: { boleto: string; card: string; pixInstallments: string }
  thankYouScript: string
  legal: { storeName: string; legalName: string; taxId: string; address: string; siteUrl: string }
}

export const CHECKOUT_EXTRAS_DEFAULTS: CheckoutExtras = {
  proofs: { items: [] },
  deliveryNote: "",
  boletoNote: "",
  redirect: { boleto: "", card: "", pixInstallments: "" },
  thankYouScript: "",
  legal: { storeName: "", legalName: "", taxId: "", address: "", siteUrl: "" },
}

const str = (v: unknown) => (typeof v === "string" ? v : "")

export const getCheckoutExtras = async (): Promise<CheckoutExtras> => {
  return sdk.client
    .fetch<{ settings: Record<string, Record<string, unknown> | null> }>("/store/checkout-settings", {
      method: "GET",
      next: { revalidate: 30 },
    })
    .then(({ settings }) => {
      const proofs = settings["checkout-1-proofs:v1"] ?? { items: [] }
      const rules = settings["checkout-rules-settings:v1"] ?? {}
      const redirect = settings["checkout-redirect-settings:v1"] ?? {}
      const scripts = settings["checkout-scripts-settings:v1"] ?? {}
      const legal = settings["store-legal-info:v1"] ?? {}
      return {
        proofs,
        deliveryNote: str(rules.deliveryNote),
        boletoNote: str(rules.boletoNote),
        redirect: { boleto: str(redirect.boleto), card: str(redirect.card), pixInstallments: str(redirect.pixInstallments) },
        thankYouScript: str(scripts.thankYouScript),
        legal: {
          storeName: str(legal.storeName),
          legalName: str(legal.legalName),
          taxId: str(legal.taxId),
          address: str(legal.address),
          siteUrl: str(legal.siteUrl),
        },
      }
    })
    .catch(() => CHECKOUT_EXTRAS_DEFAULTS)
}

/** Nome da loja cadastrado no Medusa; usado quando o checkout não tem nome próprio. */
export const getStoreName = async (): Promise<string> => {
  return sdk.client
    .fetch<{ name: string }>("/store/store-info", { method: "GET", next: { revalidate: 300 } })
    .then(({ name }) => name || "Loja")
    .catch(() => "Loja")
}
