import { model } from "@medusajs/framework/utils"

// Páginas da loja (Sobre nós, Termos de uso...). Visível aparece na vitrine; oculta fica só no painel.
const ThemaPage = model.define("thema_page", {
  id: model.id({ prefix: "thpg" }).primaryKey(),
  title: model.text(),
  visibility: model.enum(["visible", "hidden"]).default("visible"),
  content: model.text().default(""),
  handle: model.text().default(""),
  meta_title: model.text().default(""),
  meta_description: model.text().default(""),
  // Quando a página passa a aparecer. Vazio = desde já (se visível).
  publish_at: model.dateTime().nullable(),
  template: model.text().default("default"),
})

export default ThemaPage
