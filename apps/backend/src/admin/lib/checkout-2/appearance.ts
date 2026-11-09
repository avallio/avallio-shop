import { HEX_ERROR, isHex } from "./colors"
import { sanitizeAndFixCss } from "./css-fixer"
import { readStore, writeStore } from "./storage"

export { sanitizeAndFixCss }

export type ButtonShape = "rect" | "rounded" | "pill"

export interface AppearanceSettings {
  titleColor: string
  activeStepColor: string
  discountValueColor: string
  tagColor: string
  tagTextColor: string
  primaryBg: string
  primaryText: string
  secondaryBg: string
  secondaryText: string
  tertiaryText: string
  titleFont: string
  textFont: string
  titleUppercase: boolean
  buttonUppercase: boolean
  buttonShape: ButtonShape
  highlightBestDiscount: boolean
  firstPurchasePopupIcon: boolean
  customCss: string
}

export const APPEARANCE_DEFAULTS: AppearanceSettings = {
  titleColor: "#666666",
  activeStepColor: "#999999",
  discountValueColor: "#1F7A4D",
  tagColor: "#1F7A4D",
  tagTextColor: "#FFFFFF",
  primaryBg: "#1F1B22",
  primaryText: "#FFFFFF",
  secondaryBg: "#F1F0EE",
  secondaryText: "#1F1B22",
  tertiaryText: "#666666",
  titleFont: "Inter",
  textFont: "Inter",
  titleUppercase: false,
  buttonUppercase: false,
  buttonShape: "rounded",
  highlightBestDiscount: false,
  firstPurchasePopupIcon: true,
  customCss: "",
}

export const FONT_OPTIONS = [
  "Inter",
  "Rubik",
  "Roboto",
  "Open Sans",
  "Poppins",
  "Montserrat",
  "Lato",
]

const COLOR_GROUPS = {
  general: [
    "titleColor",
    "activeStepColor",
    "discountValueColor",
    "tagColor",
    "tagTextColor",
  ],
  buttons: [
    "primaryBg",
    "primaryText",
    "secondaryBg",
    "secondaryText",
    "tertiaryText",
  ],
} as const

export const CSS_MAX = 20000

const KEY = "checkout-appearance-settings:v1"

export const getAppearanceSettings = async () =>
  readStore(KEY, APPEARANCE_DEFAULTS)

export function validateAppearance(
  s: AppearanceSettings
): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const k of [...COLOR_GROUPS.general, ...COLOR_GROUPS.buttons]) {
    if (!isHex(s[k])) {
      errors[k] = HEX_ERROR
    }
  }
  if (s.customCss.length > CSS_MAX) {
    errors.customCss = `No máximo ${CSS_MAX} caracteres.`
  }
  return errors
}

export async function saveAppearanceSettings(s: AppearanceSettings) {
  const sanitized: AppearanceSettings = {
    ...s,
    customCss: sanitizeAndFixCss(s.customCss),
  }
  const errors = validateAppearance(sanitized)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(KEY, sanitized)
}

export function resetAppearanceColors(
  s: AppearanceSettings,
  group: keyof typeof COLOR_GROUPS
): AppearanceSettings {
  const next = { ...s }
  for (const k of COLOR_GROUPS[group]) {
    next[k] = APPEARANCE_DEFAULTS[k]
  }
  return next
}
