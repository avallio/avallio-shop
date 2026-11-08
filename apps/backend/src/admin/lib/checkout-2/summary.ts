import { readStore, writeStore } from "./storage"

export type MobileSummary = "closed" | "open"

export interface SummarySettings {
  mobileSummary: MobileSummary
  showCoupon: boolean
  allowQtyChange: boolean
  showOrderNote: boolean
}

export const SUMMARY_DEFAULTS: SummarySettings = {
  mobileSummary: "closed",
  showCoupon: true,
  allowQtyChange: false,
  showOrderNote: false,
}

const KEY = "checkout-summary-settings:v1"

export const getSummarySettings = async () => readStore(KEY, SUMMARY_DEFAULTS)
export const validateSummary = (): Record<string, string> => ({})
export const saveSummarySettings = async (s: SummarySettings) =>
  writeStore(KEY, s)
