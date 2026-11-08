import { readStore, writeStore } from "./storage"

export interface FastCheckoutSettings {
  enabled: boolean
}

export const FAST_DEFAULTS: FastCheckoutSettings = { enabled: false }

const KEY = "checkout-fast-settings:v1"

export const getFastCheckout = async () => readStore(KEY, FAST_DEFAULTS)
export const validateFast = (): Record<string, string> => ({})
export const saveFastCheckout = async (s: FastCheckoutSettings) =>
  writeStore(KEY, s)
