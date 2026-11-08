import { HEX_ERROR, isHex } from "./colors"
import { readStore, writeStore } from "./storage"

export interface OrderBumpStyle {
  offerBg: string
  offerBorder: string
  buttonColor: string
}

export const ORDER_BUMP_DEFAULTS: OrderBumpStyle = {
  offerBg: "#D4FFE2",
  offerBorder: "#D0D0D0",
  buttonColor: "#1F7A4D",
}

const ORDER_BUMP_KEYS = ["offerBg", "offerBorder", "buttonColor"] as const

const KEY = "checkout-orderbump-style:v1"

export const getOrderBumpStyle = async () => readStore(KEY, ORDER_BUMP_DEFAULTS)

export function validateOrderBump(s: OrderBumpStyle): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const k of ORDER_BUMP_KEYS) {
    if (!isHex(s[k])) {
      errors[k] = HEX_ERROR
    }
  }
  return errors
}

export async function saveOrderBumpStyle(s: OrderBumpStyle) {
  const errors = validateOrderBump(s)
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0])
  }
  return writeStore(KEY, s)
}
