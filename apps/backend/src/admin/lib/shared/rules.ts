import { HEX_ERROR, isHex } from "./colors"
import { readStore, writeStore } from "./storage"

export const CART_BUTTON_TEXT_MAX = 40

export const DRAWER_COLOR_KEYS =["drawerBg", "drawerText", "drawerButtonBg", "drawerButtonText", "drawerAccent"] as const

export type AllowedBuyers = "all" | "individuals" | "companies"
export type PreferredPayment = "none" | "pix" | "card" | "boleto"
// O que acontece ao clicar em comprar: vai para a página do carrinho, abre a gaveta da sacola, vai direto ao checkout
// ou mantém o menu suspenso do carrinho no topo.
export type CartMode = "page" | "drawer" | "checkout" | "dropdown"

export const CART_MODES: CartMode[] = ["page", "drawer", "checkout", "dropdown"]

export interface RulesSettings {
  // geral
  sequentialOrders: boolean
  autoSelectFirstAddress: boolean
  alwaysAskAddress: boolean
  askBirthDate: boolean
  autoSelectMaxInstallment: boolean
  showInstallmentInterest: boolean
  singleOrderBump: boolean
  // frete
  showDeliveryTime: boolean
  deliveryInDays: boolean
  businessDays: boolean
  showDeliveryDateOnThankYou: boolean
  showOriginalFreeShipping: boolean
  // carrinho e upsell
  cartMode: CartMode
  freeShippingFrom: number
  // Botão de finalizar compra, em todos os carrinhos.
  cartButtonText: string
  // Cores da sacola lateral e do botão de finalizar.
  drawerBg: string
  drawerText: string
  drawerButtonBg: string
  drawerButtonText: string
  drawerAccent: string
  showShippingCalcInCart: boolean
  mergeUpsellOrders: boolean
  // pedidos e pagamentos
  allowedBuyers: AllowedBuyers
  preferredPayment: PreferredPayment
  dailyCardLimitPerIp: number
  maxItemsPerOrder: number
  deliveryNote: string
  boletoNote: string
}

export const RULES_DEFAULTS: RulesSettings = {
  sequentialOrders: false,
  autoSelectFirstAddress: false,
  alwaysAskAddress: false,
  askBirthDate: false,
  autoSelectMaxInstallment: false,
  showInstallmentInterest: false,
  singleOrderBump: false,
  showDeliveryTime: true,
  deliveryInDays: false,
  businessDays: false,
  showDeliveryDateOnThankYou: false,
  showOriginalFreeShipping: false,
  cartMode: "page",
  freeShippingFrom: 0,
  cartButtonText: "Finalizar compra",
  drawerBg: "#FFFFFF",
  drawerText: "#111111",
  drawerButtonBg: "#111111",
  drawerButtonText: "#FFFFFF",
  drawerAccent: "#111111",
  showShippingCalcInCart: true,
  mergeUpsellOrders: false,
  allowedBuyers: "all",
  preferredPayment: "none",
  dailyCardLimitPerIp: 3,
  maxItemsPerOrder: 50,
  deliveryNote: "",
  boletoNote:
    "O envio começa depois da confirmação do pagamento, em até 48 horas. O prazo de entrega passa a contar a partir dessa confirmação.",
}

export const RULES_LIMITS = {
  dailyMin: 3,
  dailyMax: 99,
  itemsMin: 1,
  itemsMax: 999,
  noteMax: 300,
}

const KEY = "checkout-rules-settings:v1"

export const getRulesSettings = async () => readStore(KEY, RULES_DEFAULTS)

export function validateRules(s: RulesSettings): Record<string, string> {
  const errors: Record<string, string> = {}
  const { dailyMin, dailyMax, itemsMin, itemsMax, noteMax } = RULES_LIMITS
  if (
    !Number.isInteger(s.dailyCardLimitPerIp) ||
    s.dailyCardLimitPerIp < dailyMin ||
    s.dailyCardLimitPerIp > dailyMax
  ) {
    errors.dailyCardLimitPerIp = `Informe um número de ${dailyMin} a ${dailyMax}.`
  }
  if (
    !Number.isInteger(s.maxItemsPerOrder) ||
    s.maxItemsPerOrder < itemsMin ||
    s.maxItemsPerOrder > itemsMax
  ) {
    errors.maxItemsPerOrder = `Informe um número de ${itemsMin} a ${itemsMax}.`
  }
  if (!s.cartButtonText.trim() || s.cartButtonText.length > CART_BUTTON_TEXT_MAX) {
    errors.cartButtonText = `Informe um texto de 1 a ${CART_BUTTON_TEXT_MAX} caracteres.`
  }
  for (const key of DRAWER_COLOR_KEYS) {
    if (!isHex(s[key])) {
      errors[key] = HEX_ERROR
    }
  }
  if (!Number.isFinite(s.freeShippingFrom) || s.freeShippingFrom < 0) {
    errors.freeShippingFrom = "Informe um valor igual ou maior que zero. Use 0 para desligar a barra."
  }
  if (!CART_MODES.includes(s.cartMode)) {
    errors.cartMode = "Escolha como o carrinho abre ao clicar em comprar."
  }
  if (s.deliveryNote.length > noteMax) {
    errors.deliveryNote = `No máximo ${noteMax} caracteres.`
  }
  if (s.boletoNote.length > noteMax) {
    errors.boletoNote = `No máximo ${noteMax} caracteres.`
  }
  return errors
}

// Campos do carrinho: editados nas telas Configurações e Aparência e em Compra direta.
export const CART_RULE_KEYS = [
  "cartMode",
  "freeShippingFrom",
  "showShippingCalcInCart",
  "maxItemsPerOrder",
  "cartButtonText",
  "drawerBg",
  "drawerText",
  "drawerButtonBg",
  "drawerButtonText",
  "drawerAccent",
] as const satisfies readonly (keyof RulesSettings)[]

export const OTHER_RULE_KEYS = (Object.keys(RULES_DEFAULTS) as (keyof RulesSettings)[]).filter(
  (key) => !(CART_RULE_KEYS as readonly string[]).includes(key)
)

/**
 * Grava só os campos da tela. Os demais são relidos do servidor agora, então uma tela aberta
 * com valores antigos não apaga ajustes feitos em outra.
 */
export async function saveRulesFields(draft: RulesSettings, keys: readonly (keyof RulesSettings)[]) {
  const errors = validateRules(draft)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  const current = await readStore(KEY, RULES_DEFAULTS)
  const next: RulesSettings = { ...current }
  for (const key of keys) {
    Object.assign(next, { [key]: draft[key] })
  }
  return writeStore(KEY, next)
}
