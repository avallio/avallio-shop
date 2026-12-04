// Configurações do Checkout (checkout nativo da vitrine), guardadas no módulo checkout_settings.
import { HEX_ERROR, isHex } from "../shared/colors"
import { sanitizeAndFixCss } from "../shared/css-fixer"
import { readStore, writeStore } from "../shared/storage"

export type ButtonShape = "rect" | "rounded" | "pill" | "custom"

export interface CheckoutSettings {
  // Cores
  titleColor: string
  accentColor: string
  accentSoftColor: string
  buttonBg: string
  buttonText: string
  summaryBg: string
  couponBg: string
  couponText: string
  totalColor: string
  discountColor: string
  summaryText: string
  fieldBg: string
  buttonShape: ButtonShape
  buttonRadius: number
  fieldShape: ButtonShape
  fieldRadius: number
  titleFont: string
  textFont: string
  titleUppercase: boolean
  buttonUppercase: boolean
  // Banner de aviso no topo
  bannerEnabled: boolean
  bannerText: string
  bannerBg: string
  bannerTextColor: string
  // Cronômetro de escassez
  timerEnabled: boolean
  timerMinutes: number
  timerText: string
  timerBg: string
  timerTextColor: string
  // Cabeçalho
  storeName: string
  logoDataUrl: string | null
  headerBannerDataUrl: string | null
  logoPosition: "left" | "center" | "right"
  // Rodapé
  footerBg: string
  footerText: string
  showPaymentIcons: boolean
  securityText: string
  showTaxId: boolean
  showAddress: boolean
  paymentsText: string
  showSecuritySeal: boolean
  supportPhone: string
  supportEmail: string
  // Order bump
  bumpBg: string
  bumpBorder: string
  bumpTitleColor: string
  bumpButtonBg: string
  bumpButtonText: string
  bumpBadgeText: string
  bumpBorderStyle: "dashed" | "solid" | "none" | "shadow"
  orderBumpEnabled: boolean
  orderBumpTitle: string
  orderBumpText: string
  orderBumpLabel: string
  orderBumpVariantId: string
  orderBumpProductTitle: string
  orderBumpScope: "all" | "product"
  orderBumpTriggers: { id: string; title: string }[]
  showCartIcon: boolean
  hideHeader: boolean
  // Seções
  showStepCounter: boolean
  identificationTitle: string
  deliveryTitle: string
  paymentTitle: string
  // Identificação
  showLoginLink: boolean
  requireCpf: boolean
  requirePhone: boolean
  // Entrega
  cepLookup: boolean
  deliveryMethodTitle: string
  freeShippingLabel: string
  // Pagamento
  showCardBrands: boolean
  cardBrands: string
  manualPaymentNote: string
  payButtonLabel: string
  showPriceOnButton: boolean
  // Resumo
  showCoupon: boolean
  showSavings: boolean
  summaryOpen: boolean
  checkoutModel: "page" | "steps"
  // Rodapé
  showTerms: boolean
  termsText: string
  termsLabel: string
  termsUrl: string
  customCss: string
}

export const CHECKOUT_DEFAULTS: CheckoutSettings = {
  titleColor: "#111111",
  accentColor: "#111111",
  accentSoftColor: "#F5F5F5",
  buttonBg: "#111111",
  buttonText: "#FFFFFF",
  summaryBg: "#F5F5F5",
  couponBg: "#E8E8E8",
  couponText: "#555555",
  totalColor: "#111111",
  discountColor: "#111111",
  summaryText: "#111111",
  fieldBg: "#FFFFFF",
  buttonShape: "rounded",
  buttonRadius: 8,
  fieldShape: "rounded",
  fieldRadius: 8,
  titleFont: "Inter",
  textFont: "Inter",
  titleUppercase: false,
  buttonUppercase: false,
  bannerEnabled: false,
  bannerText: "Frete grátis para todo o Brasil nesta semana",
  bannerBg: "#111111",
  bannerTextColor: "#FFFFFF",
  timerEnabled: false,
  timerMinutes: 10,
  timerText: "Seu desconto está reservado por",
  timerBg: "#F5F5F5",
  timerTextColor: "#111111",
  storeName: "",
  logoDataUrl: null,
  headerBannerDataUrl: null,
  logoPosition: "left",
  footerBg: "#F5F5F5",
  footerText: "#666666",
  showPaymentIcons: false,
  securityText: "Checkout seguro",
  showTaxId: false,
  showAddress: false,
  paymentsText: "Pix · Cartão de crédito · Boleto",
  showSecuritySeal: true,
  supportPhone: "",
  supportEmail: "",
  bumpBg: "#F5F5F5",
  bumpBorder: "#D4D4D8",
  bumpTitleColor: "#111111",
  bumpButtonBg: "#111111",
  bumpButtonText: "#FFFFFF",
  bumpBadgeText: "Você tem 1 oferta!",
  bumpBorderStyle: "solid",
  orderBumpEnabled: false,
  orderBumpTitle: "Adicione à sua compra",
  orderBumpText: "Aproveite esta oferta antes de finalizar.",
  orderBumpLabel: "Sim, quero adicionar",
  orderBumpVariantId: "",
  orderBumpProductTitle: "",
  orderBumpScope: "all",
  orderBumpTriggers: [],
  showCartIcon: true,
  hideHeader: false,
  showStepCounter: true,
  identificationTitle: "Identificação",
  deliveryTitle: "Entrega",
  paymentTitle: "Pagamento",
  showLoginLink: true,
  requireCpf: true,
  requirePhone: true,
  cepLookup: true,
  deliveryMethodTitle: "Escolha uma forma de entrega:",
  freeShippingLabel: "Grátis",
  showCardBrands: true,
  cardBrands: "Amex, Visa, Diners, Mastercard, Discover, Aura, Elo",
  manualPaymentNote: "Você receberá as instruções de pagamento após confirmar o pedido.",
  payButtonLabel: "Pagar agora",
  showPriceOnButton: false,
  showCoupon: true,
  showSavings: true,
  summaryOpen: false,
  checkoutModel: "page",
  showTerms: true,
  termsText: "Ao finalizar o pedido você concorda com nossos",
  termsLabel: "Termos e políticas",
  termsUrl: "/terms",
  customCss: "",
}

export const COLOR_KEYS = [
  "summaryText",
  "fieldBg",
  "couponBg",
  "couponText",
  "totalColor",
  "discountColor",
  "titleColor",
  "bannerBg",
  "bannerTextColor",
  "timerBg",
  "timerTextColor",
  "accentColor",
  "accentSoftColor",
  "buttonBg",
  "buttonText",
  "summaryBg",
  "bumpBg",
  "bumpBorder",
  "bumpTitleColor",
  "bumpButtonBg",
  "bumpButtonText",
] as const

export const CHECKOUT_FONTS = ["Inter", "Rubik", "Roboto", "Open Sans", "Poppins", "Montserrat", "Lato"] as const
export const TEXT_MAX = 120
export const LOGO_MAX_BYTES = 500 * 1024
export const BANNER_MAX_BYTES = 1024 * 1024
const LOGO_PATTERN = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/
export const CSS_MAX = 20000

export const KEY = "checkout-1:v1"

export const getCheckoutSettings = async () => readStore(KEY, CHECKOUT_DEFAULTS)

export function validateCheckout(s: CheckoutSettings): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const k of COLOR_KEYS) {
    if (!isHex(s[k])) errors[k] = HEX_ERROR
  }
  const texts: (keyof CheckoutSettings)[] = [
    "identificationTitle",
    "deliveryTitle",
    "paymentTitle",
    "deliveryMethodTitle",
    "freeShippingLabel",
    "cardBrands",
    "payButtonLabel",
    "termsText",
    "termsLabel",
    "termsUrl",
  ]
  for (const k of texts) {
    const v = s[k]
    if (typeof v !== "string" || !v.trim()) errors[k] = "Preencha este campo."
    else if (v.length > TEXT_MAX) errors[k] = `No máximo ${TEXT_MAX} caracteres.`
  }
  if (s.manualPaymentNote.length > 300) errors.manualPaymentNote = "No máximo 300 caracteres."
  if (!/^(\/|https:\/\/)/.test(s.termsUrl)) errors.termsUrl = "Use um caminho da loja (/termos) ou um link https://."
  if (s.logoDataUrl !== null && (!LOGO_PATTERN.test(s.logoDataUrl) || s.logoDataUrl.length > LOGO_MAX_BYTES * 1.4))
    errors.logoDataUrl = "Envie uma imagem .jpg ou .png de até 500 KB."
  if (s.headerBannerDataUrl !== null && (!LOGO_PATTERN.test(s.headerBannerDataUrl) || s.headerBannerDataUrl.length > BANNER_MAX_BYTES * 1.4))
    errors.headerBannerDataUrl = "Envie uma imagem .jpg ou .png de até 1 MB."
  if (s.bannerEnabled && !s.bannerText.trim()) errors.bannerText = "Escreva o texto do banner."
  if (s.bannerText.length > TEXT_MAX) errors.bannerText = `No máximo ${TEXT_MAX} caracteres.`
  if (s.timerEnabled && (!Number.isInteger(s.timerMinutes) || s.timerMinutes < 1 || s.timerMinutes > 120))
    errors.timerMinutes = "Use de 1 a 120 minutos."
  if (s.timerText.length > TEXT_MAX) errors.timerText = `No máximo ${TEXT_MAX} caracteres.`
  for (const k of ["bannerBg", "bannerTextColor", "timerBg", "timerTextColor"] as const) {
    if (!isHex(s[k])) errors[k] = HEX_ERROR
  }
  if (!(CHECKOUT_FONTS as readonly string[]).includes(s.titleFont) || !(CHECKOUT_FONTS as readonly string[]).includes(s.textFont))
    errors.titleFont = "Escolha uma fonte da lista."
  for (const k of ["footerBg", "footerText", ...Object.keys({bumpBg:1,bumpBorder:1,bumpTitleColor:1,bumpButtonBg:1,bumpButtonText:1})] as (keyof CheckoutSettings)[]) if (!isHex(s[k])) errors[k] = HEX_ERROR
  if (s.supportEmail && !/^[^s@]+@[^s@]+.[^s@]+$/.test(s.supportEmail)) errors.supportEmail = "E-mail inválido."
  if (s.supportPhone.length > 30) errors.supportPhone = "No máximo 30 caracteres."
  if (s.orderBumpEnabled) {
    if (!s.orderBumpTitle.trim()) errors.orderBumpTitle = "Escreva o título da oferta."
    if (!/^variant_/.test(s.orderBumpVariantId)) errors.orderBumpVariantId = "Escolha um produto para a oferta."
    if (s.orderBumpScope === "product" && s.orderBumpTriggers.length === 0) errors.orderBumpTriggers = "Escolha ao menos um produto que mostra a oferta."
  }
  if (s.bumpBadgeText.length > 60) errors.bumpBadgeText = "No máximo 60 caracteres."
  if (!["dashed", "solid", "none", "shadow"].includes(s.bumpBorderStyle)) errors.bumpBorderStyle = "Estilo de borda inválido."
  for (const k of ["buttonRadius", "fieldRadius"] as const) {
    if (!Number.isInteger(s[k]) || s[k] < 0 || s[k] > 40) errors[k] = "Use de 0 a 40 px."
  }
  if (s.checkoutModel !== "page" && s.checkoutModel !== "steps") errors.checkoutModel = "Modelo inválido."
  if (s.logoPosition !== "left" && s.logoPosition !== "center" && s.logoPosition !== "right") {
    errors.logoPosition = "Posição inválida."
  }
  if (s.customCss.length > CSS_MAX) errors.customCss = `No máximo ${CSS_MAX} caracteres.`
  return errors
}

export async function saveCheckoutSettings(s: CheckoutSettings) {
  const sanitized: CheckoutSettings = { ...s, customCss: sanitizeAndFixCss(s.customCss) }
  const errors = validateCheckout(sanitized)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(KEY, sanitized)
}

export function resetCheckoutColors(s: CheckoutSettings): CheckoutSettings {
  const next = { ...s }
  for (const k of COLOR_KEYS) next[k] = CHECKOUT_DEFAULTS[k]
  return next
}
