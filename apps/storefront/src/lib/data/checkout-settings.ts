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

/** O que acontece ao clicar em comprar: página do carrinho, gaveta lateral ou direto no checkout. */
export type CartMode = "page" | "drawer" | "checkout" | "dropdown"

/** Ajustes do carrinho, guardados nas Regras do painel (mesmo registro das regras do checkout). */
/** Cores da sacola lateral. */
export interface DrawerColors {
  bg: string
  text: string
  buttonBg: string
  buttonText: string
  accent: string
}

export const DRAWER_COLOR_DEFAULTS: DrawerColors = {
  bg: "#FFFFFF",
  text: "#111111",
  buttonBg: "#111111",
  buttonText: "#FFFFFF",
  accent: "#111111",
}

export const CART_BUTTON_TEXT_DEFAULT = "Finalizar compra"

export interface CartSettings {
  cartMode: CartMode
  // Valor do carrinho a partir do qual o frete é grátis; 0 desliga a barra.
  freeShippingFrom: number
  // Texto do botão de finalizar, em todos os carrinhos.
  buttonText: string
  drawerColors: DrawerColors
  showShippingCalcInCart: boolean
  maxItemsPerOrder: number
}

export const CART_DEFAULTS: CartSettings = {
  cartMode: "page",
  freeShippingFrom: 0,
  buttonText: CART_BUTTON_TEXT_DEFAULT,
  drawerColors: DRAWER_COLOR_DEFAULTS,
  showShippingCalcInCart: true,
  maxItemsPerOrder: 50,
}

const hexOr = (value: unknown, fallback: string) => (typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value) ? value : fallback)

export const getCartSettings = async (): Promise<CartSettings> => {
  return sdk.client
    .fetch<{ settings: Record<string, Record<string, unknown> | null> }>("/store/checkout-settings", {
      method: "GET",
      // Curto: o que o lojista salva no painel precisa chegar à vitrine em poucos segundos.
      next: { revalidate: 5 },
    })
    .then(({ settings }) => {
      const rules = settings["checkout-rules-settings:v1"] ?? {}
      return {
        cartMode: ["page", "drawer", "checkout", "dropdown"].includes(rules.cartMode as string) ? (rules.cartMode as CartMode) : CART_DEFAULTS.cartMode,
        freeShippingFrom: typeof rules.freeShippingFrom === "number" && rules.freeShippingFrom > 0 ? rules.freeShippingFrom : CART_DEFAULTS.freeShippingFrom,
        buttonText: typeof rules.cartButtonText === "string" && rules.cartButtonText.trim() ? rules.cartButtonText.trim().slice(0, 40) : CART_BUTTON_TEXT_DEFAULT,
        drawerColors: {
          bg: hexOr(rules.drawerBg, DRAWER_COLOR_DEFAULTS.bg),
          text: hexOr(rules.drawerText, DRAWER_COLOR_DEFAULTS.text),
          buttonBg: hexOr(rules.drawerButtonBg, DRAWER_COLOR_DEFAULTS.buttonBg),
          buttonText: hexOr(rules.drawerButtonText, DRAWER_COLOR_DEFAULTS.buttonText),
          accent: hexOr(rules.drawerAccent, DRAWER_COLOR_DEFAULTS.accent),
        },
        showShippingCalcInCart: typeof rules.showShippingCalcInCart === "boolean" ? rules.showShippingCalcInCart : CART_DEFAULTS.showShippingCalcInCart,
        maxItemsPerOrder: typeof rules.maxItemsPerOrder === "number" ? rules.maxItemsPerOrder : CART_DEFAULTS.maxItemsPerOrder,
      }
    })
    .catch(() => CART_DEFAULTS)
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

/** Nome da loja cadastrado na Avallio; usado quando o checkout não tem nome próprio. */
export const getStoreName = async (): Promise<string> => {
  return sdk.client
    .fetch<{ name: string }>("/store/store-info", { method: "GET", next: { revalidate: 300 } })
    .then(({ name }) => name || "Loja")
    .catch(() => "Loja")
}
