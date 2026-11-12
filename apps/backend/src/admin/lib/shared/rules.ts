import { readStore, writeStore } from "./storage"

export type AllowedBuyers = "all" | "individuals" | "companies"
export type PreferredPayment = "none" | "pix" | "card" | "boleto"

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
  if (s.deliveryNote.length > noteMax) {
    errors.deliveryNote = `No máximo ${noteMax} caracteres.`
  }
  if (s.boletoNote.length > noteMax) {
    errors.boletoNote = `No máximo ${noteMax} caracteres.`
  }
  return errors
}

export async function saveRulesSettings(s: RulesSettings) {
  const errors = validateRules(s)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(KEY, s)
}
