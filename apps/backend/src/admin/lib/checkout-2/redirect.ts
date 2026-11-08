import { readStore, writeStore } from "./storage"

export interface RedirectSettings {
  boleto: string
  card: string
  deposit: string
  upsell: string
  pixInstallments: string
}

export const REDIRECT_DEFAULTS: RedirectSettings = {
  boleto: "",
  card: "",
  deposit: "",
  upsell: "",
  pixInstallments: "",
}

export const REDIRECT_FIELDS: { key: keyof RedirectSettings; label: string }[] =
  [
    { key: "boleto", label: "Para boleto" },
    { key: "card", label: "Para cartão" },
    { key: "deposit", label: "Para depósito" },
    { key: "upsell", label: "Para compras de upsell" },
    { key: "pixInstallments", label: "Para Pix parcelado" },
  ]

const KEY = "checkout-redirect-settings:v1"

export const getRedirectSettings = async () => readStore(KEY, REDIRECT_DEFAULTS)

/** Vazio é permitido. Preenchido precisa ser um endereço https completo. Esquemas como javascript: são recusados. */
export function validateRedirect(s: RedirectSettings): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const { key } of REDIRECT_FIELDS) {
    const v = s[key].trim()
    if (!v) {
      continue
    }
    try {
      const u = new URL(v)
      if (u.protocol !== "https:" || !u.hostname.includes(".")) {
        throw new Error()
      }
    } catch {
      errors[key] = "Use um endereço completo que comece com https://"
    }
    if (v.length > 2000) {
      errors[key] = "Endereço longo demais."
    }
  }
  return errors
}

export async function saveRedirectSettings(s: RedirectSettings) {
  const errors = validateRedirect(s)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  const clean = Object.fromEntries(
    Object.entries(s).map(([k, v]) => [k, v.trim()])
  ) as unknown as RedirectSettings
  return writeStore(KEY, clean)
}
