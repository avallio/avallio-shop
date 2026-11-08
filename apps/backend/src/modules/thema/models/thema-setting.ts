import { model } from "@medusajs/framework/utils"

// Uma linha por área de configuração: acesso à loja ("thema-store:v1") e modo privado ("thema-private:v1").
const ThemaSetting = model.define("thema_setting", {
  id: model.id({ prefix: "thset" }).primaryKey(),
  key: model.text().unique(),
  value: model.json(),
})

export default ThemaSetting
