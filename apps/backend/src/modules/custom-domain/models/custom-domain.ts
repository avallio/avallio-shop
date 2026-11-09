import { model } from "@medusajs/framework/utils"

export const CustomDomain = model.define("custom_domain", {
  id: model.id({ prefix: "dom" }).primaryKey(),
  store_id: model.text().unique(),
  custom_domain: model.text().unique().nullable(),
  default_domain: model.text(),
  verification_token: model.text().nullable(),
  status: model
    .enum(["active", "pending_verification", "failed", "fallback_default"])
    .default("fallback_default"),
  ssl_status: model.enum(["pending", "active", "error"]).nullable(),
  dns_records: model.json().nullable(),
})

export default CustomDomain

