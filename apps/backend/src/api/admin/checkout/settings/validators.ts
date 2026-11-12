import { z } from "@medusajs/framework/zod"

// As mesmas áreas de BACKUP_KEYS em src/admin/lib/shared/storage.ts.
export const CHECKOUT_SETTING_KEYS = [
  "checkout-header-settings:v1",
  "checkout-footer-settings:v1",
  "store-legal-info:v1",
  "checkout-summary-settings:v1",
  "checkout-appearance-settings:v1",
  "checkout-orderbump-style:v1",
  "checkout-rules-settings:v1",
  "checkout-fast-settings:v1",
  "checkout-redirect-settings:v1",
  "checkout-scripts-settings:v1",
  "checkout-testimonies:v1",
  "checkout-payments:v1",
  "checkout-1:v1",
  "checkout-1-proofs:v1",
] as const

const SettingValue = z.record(z.string(), z.unknown())

// Lista fechada de campos: qualquer outro, como chaves de gateway, é descartado antes de gravar.
const PaymentsValue = z
  .object({
    affiliations: z.array(
      z.object({
        id: z.string(),
        gateway: z.string(),
        name: z.string(),
        active: z.boolean(),
      })
    ),
    routing: z.record(z.string(), z.string().nullable()),
    retryEnabled: z.boolean(),
  })
  .partial()

export const PostCheckoutSettingsSchema = z.object({
  settings: z.strictObject(
    Object.fromEntries(
      CHECKOUT_SETTING_KEYS.map((key) => [
        key,
        (key === "checkout-payments:v1"
          ? PaymentsValue
          : SettingValue
        ).optional(),
      ])
    )
  ),
})

export type PostCheckoutSettingsBody = {
  settings: Record<string, Record<string, unknown>>
}
