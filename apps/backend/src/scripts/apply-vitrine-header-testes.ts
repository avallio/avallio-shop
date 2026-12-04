/**
 * Aplica o cabeçalho do modelo vitrine ao tema "Testes" e liga o modelo visual "vitrine".
 * Só troca o cabeçalho, o texto da busca e os esquemas de cor; o resto do tema fica como está.
 *
 *   npx medusa exec ./src/scripts/apply-vitrine-header-testes.ts
 */
import { readFileSync } from "fs"
import { join } from "path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { readPackage } from "../lib/thema/package"
import type { ThemeContent } from "../lib/thema/types"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

const THEME_NAME = "Testes"

export default async function applyVitrineHeaderTestes({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  const theme = [overview.main, ...overview.drafts].find((t) => t && t.name === THEME_NAME) ?? null
  if (!theme) {
    throw new Error(`Tema "${THEME_NAME}" não encontrado. Rode create-testes-theme antes.`)
  }

  const { content } = await service.getThemeContent(theme.id)
  const pkg = readPackage(JSON.parse(readFileSync(join(process.cwd(), "src/lib/thema/themes/vitrine.json"), "utf8")))
  if (!pkg.ok) {
    throw new Error(`Modelo vitrine inválido: ${pkg.error}`)
  }
  const source = pkg.content as unknown as ThemeContent

  const next = JSON.parse(JSON.stringify(content)) as ThemeContent
  next.header = JSON.parse(JSON.stringify(source.header))
  next.copy = { ...next.copy, searchPlaceholder: source.copy.searchPlaceholder }
  for (const scheme of source.colorSchemes) {
    if (!next.colorSchemes.some((s) => s.id === scheme.id)) next.colorSchemes.push(scheme)
  }
  next.settings = { ...next.settings, pageLayout: "vitrine" }

  const saved = await service.saveContent({
    id: theme.id,
    baseVersion: content.version,
    content: next,
    force: false,
  })
  logger.info(`Tema "${THEME_NAME}" atualizado com o cabeçalho vitrine (versão ${saved.version}).`)
}
