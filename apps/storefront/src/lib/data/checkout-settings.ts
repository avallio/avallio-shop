import { sdk } from "@lib/config"

export interface StoreCheckoutAppearance {
  titleColor?: string
  activeStepColor?: string
  discountValueColor?: string
  tagColor?: string
  tagTextColor?: string
  primaryBg?: string
  primaryText?: string
  secondaryBg?: string
  secondaryText?: string
  tertiaryText?: string
  titleFont?: string
  textFont?: string
  titleUppercase?: boolean
  buttonUppercase?: boolean
  buttonShape?: "rect" | "rounded" | "pill"
  highlightBestDiscount?: boolean
  firstPurchasePopupIcon?: boolean
  customCss?: string
}

export interface StoreCheckoutSettings {
  appearance?: StoreCheckoutAppearance
  header?: Record<string, any>
  footer?: Record<string, any>
  summary?: Record<string, any>
}

export const getStoreCheckoutSettings = async (): Promise<StoreCheckoutSettings | null> => {
  return sdk.client
    .fetch<{ settings: Record<string, any> }>("/store/checkout-settings", {
      method: "GET",
      next: { revalidate: 30 },
    })
    .then(({ settings }) => ({
      appearance: settings["checkout-appearance-settings:v1"] || null,
      header: settings["checkout-header-settings:v1"] || null,
      footer: settings["checkout-footer-settings:v1"] || null,
      summary: settings["checkout-summary-settings:v1"] || null,
    }))
    .catch(() => null)
}

