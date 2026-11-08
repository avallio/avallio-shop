import { model } from "@medusajs/framework/utils"

// Uma linha por área de configuração, com a mesma chave usada no arquivo de backup.
const CheckoutSetting = model.define("checkout_setting", {
  id: model.id({ prefix: "chkset" }).primaryKey(),
  key: model.text().unique(),
  value: model.json(),
})

export default CheckoutSetting
