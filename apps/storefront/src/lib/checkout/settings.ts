// Sem chamadas de API: pode ser importado no navegador (prévia) e no servidor.
/** Configurações do módulo "Checkout" do painel (Thema > Checkout). */
export interface CheckoutSettings {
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
  buttonShape: "rect" | "rounded" | "pill" | "custom"
  buttonRadius: number
  fieldShape: "rect" | "rounded" | "pill" | "custom"
  fieldRadius: number
  titleFont: string
  textFont: string
  titleUppercase: boolean
  buttonUppercase: boolean
  bannerEnabled: boolean
  bannerText: string
  bannerBg: string
  bannerTextColor: string
  timerEnabled: boolean
  timerMinutes: number
  timerText: string
  timerBg: string
  timerTextColor: string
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
  showStepCounter: boolean
  identificationTitle: string
  deliveryTitle: string
  paymentTitle: string
  showLoginLink: boolean
  requireCpf: boolean
  requirePhone: boolean
  cepLookup: boolean
  deliveryMethodTitle: string
  freeShippingLabel: string
  showCardBrands: boolean
  cardBrands: string
  manualPaymentNote: string
  payButtonLabel: string
  showPriceOnButton: boolean
  showCoupon: boolean
  showSavings: boolean
  summaryOpen: boolean
  checkoutModel: "page" | "steps"
  showTerms: boolean
  termsText: string
  termsLabel: string
  termsUrl: string
  customCss: string
}

// Os mesmos padrões de apps/backend/src/admin/lib/checkout/settings.ts (cores do tema Allure).
export const CHECKOUT_FONTS = ["Inter", "Rubik", "Roboto", "Open Sans", "Poppins", "Montserrat", "Lato"] as const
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

const HEX_KEYS = new Set<string>([
  "summaryText", "fieldBg",
  "couponBg", "couponText", "totalColor", "discountColor",
  "titleColor", "accentColor", "accentSoftColor", "buttonBg", "buttonText", "summaryBg",
  "bannerBg", "bannerTextColor", "timerBg", "timerTextColor", "footerBg", "footerText",
  ...Object.keys({bumpBg:1,bumpBorder:1,bumpTitleColor:1,bumpButtonBg:1,bumpButtonText:1}),
])

const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9A-Fa-f]{6}$/.test(v)

/** Mescla o que veio do painel com os padrões, ignorando valores com tipo errado. */
export const mergeCheckoutSettings = (raw: Record<string, unknown> | null | undefined): CheckoutSettings => {
  const out: Record<string, unknown> = { ...CHECKOUT_DEFAULTS }
  if (!raw) return out as unknown as CheckoutSettings
  for (const key of Object.keys(CHECKOUT_DEFAULTS) as (keyof CheckoutSettings)[]) {
    const def = CHECKOUT_DEFAULTS[key]
    const val = raw[key]
    if (key === "logoDataUrl" || key === "headerBannerDataUrl") {
      if (val === null || (typeof val === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(val))) out[key] = val
      continue
    }
    if (typeof val !== typeof def) continue
    if (HEX_KEYS.has(key)) {
      if (isHex(val)) out[key] = val
    } else if (key === "termsUrl") {
      if (typeof val === "string" && /^(\/(?!\/)|https:\/\/)/.test(val)) out[key] = val
    } else if (key === "checkoutModel") {
      if (val === "page" || val === "steps") out[key] = val
    } else if (key === "buttonShape" || key === "fieldShape") {
      if (val === "rect" || val === "rounded" || val === "pill" || val === "custom") out[key] = val
    } else {
      out[key] = val
    }
  }
  return out as unknown as CheckoutSettings
}
