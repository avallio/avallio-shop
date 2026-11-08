import { HEX_ERROR, isHex } from "./colors"
import { readStore, writeStore } from "./storage"

export type MobileAlignment = "left" | "center"

export interface FooterSettings {
  footerColor: string
  textColor: string
  showSupport: boolean
  supportPhone: string
  supportEmail: string
  mobileAlignment: MobileAlignment
  showPaymentIcons: boolean
  showSecuritySeal: boolean
  showStoreName: boolean
  showSiteUrl: boolean
  showStoreAddress: boolean
  showLegalInfo: boolean
}

export const FOOTER_DEFAULTS: FooterSettings = {
  footerColor: "#F5F5F5",
  textColor: "#666666",
  showSupport: false,
  supportPhone: "",
  supportEmail: "",
  mobileAlignment: "center",
  showPaymentIcons: true,
  showSecuritySeal: true,
  showStoreName: false,
  showSiteUrl: false,
  showStoreAddress: false,
  showLegalInfo: false,
}

export interface LegalInfo {
  storeName: string
  siteUrl: string
  address: string
  legalName: string
  taxId: string
}

export const LEGAL_DEFAULTS: LegalInfo = {
  storeName: "",
  siteUrl: "",
  address: "",
  legalName: "",
  taxId: "",
}

const FOOTER_KEY = "checkout-footer-settings:v1"
const LEGAL_KEY = "store-legal-info:v1"

export const getFooterSettings = async () =>
  readStore(FOOTER_KEY, FOOTER_DEFAULTS)
export const getLegalInfo = async () => readStore(LEGAL_KEY, LEGAL_DEFAULTS)

export function validateFooter(s: FooterSettings): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!isHex(s.footerColor)) {
    errors.footerColor = HEX_ERROR
  }
  if (!isHex(s.textColor)) {
    errors.textColor = HEX_ERROR
  }
  if (s.showSupport && !s.supportPhone.trim() && !s.supportEmail.trim()) {
    errors.supportPhone = "Informe um telefone ou um e-mail de atendimento."
  }
  if (s.supportEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.supportEmail)) {
    errors.supportEmail = "E-mail inválido."
  }
  return errors
}

export async function saveFooterSettings(s: FooterSettings) {
  const errors = validateFooter(s)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(FOOTER_KEY, s)
}

export const resetFooterColors = (s: FooterSettings): FooterSettings => ({
  ...s,
  footerColor: FOOTER_DEFAULTS.footerColor,
  textColor: FOOTER_DEFAULTS.textColor,
})

export function validateLegal(l: LegalInfo): Record<string, string> {
  const errors: Record<string, string> = {}
  const digits = l.taxId.replace(/\D/g, "")
  if (l.taxId && digits.length !== 11 && digits.length !== 14) {
    errors.taxId = "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos)."
  }
  return errors
}

export async function saveLegalInfo(l: LegalInfo) {
  const errors = validateLegal(l)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(LEGAL_KEY, l)
}
