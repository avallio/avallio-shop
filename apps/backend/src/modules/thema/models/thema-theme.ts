import { model } from "@medusajs/framework/utils"

// Um tema por linha. O conteúdo editável (seções, blocos, configurações) fica inteiro em `content`,
// porque o editor sempre lê e grava tudo junto. `content_version` sobe a cada gravação e serve
// para avisar quando outra janela gravou antes.
const ThemaTheme = model
  .define("thema_theme", {
    id: model.id({ prefix: "thm" }).primaryKey(),
    name: model.text(),
    role: model.enum(["main", "unpublished"]).default("unpublished"),
    version_label: model.text().nullable(),
    source: model.enum(["own", "catalog"]).default("own"),
    saved_at: model.dateTime(),
    content_version: model.number().default(1),
    content: model.json(),
  })
  .indexes([
    // No máximo um tema publicado. Garantido pelo banco, não só pela tela.
    {
      name: "IDX_thema_theme_one_main",
      on: ["role"],
      unique: true,
      where: "role = 'main' AND deleted_at IS NULL",
    },
  ])

export default ThemaTheme
