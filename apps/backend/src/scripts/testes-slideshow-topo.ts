/**
 * Encosta a apresentação de slides da página inicial no cabeçalho do tema "Testes":
 * zera o preenchimento de cima da seção. Só mexe nesse campo.
 *
 *   npx medusa exec ./src/scripts/testes-slideshow-topo.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ThemeContent } from "../lib/thema/types"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

const THEME_NAME = "Testes"

export default async function testesSlideshowTopo({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  const theme = [overview.main, ...overview.drafts].find((t) => t && t.name === THEME_NAME) ?? null
  if (!theme) {
    throw new Error(`Tema "${THEME_NAME}" não encontrado.`)
  }

  const { content } = await service.getThemeContent(theme.id)
  const next = JSON.parse(JSON.stringify(content)) as ThemeContent
  const slideshows = (next.templates.index ?? []).filter((s) => s.type === "slideshow")
  if (slideshows.length === 0) {
    throw new Error("A página inicial do tema não tem apresentação de slides.")
  }
  for (const section of slideshows) {
    section.settings = { ...section.settings, paddingTop: 0 }
  }

  const saved = await service.saveContent({
    id: theme.id,
    baseVersion: content.version,
    content: next,
    force: false,
  })
  logger.info(`Tema "${THEME_NAME}": topo da apresentação de slides zerado (versão ${saved.version}).`)
}
