/**
 * Deixa o tema "Testes" em preto e branco: troca as cores de todos os esquemas de cor.
 * Só mexe nas cores dos esquemas; o conteúdo das seções continua igual.
 *
 *   npx medusa exec ./src/scripts/testes-preto-e-branco.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ThemeContent } from "../lib/thema/types"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

const THEME_NAME = "Testes"

const BLACK_AND_WHITE: Record<string, Omit<ThemeContent["colorSchemes"][number], "id" | "name">> = {
  claro: { bg: "#FFFFFF", text: "#000000", accent: "#000000", buttonBg: "#000000", buttonText: "#FFFFFF" },
  suave: { bg: "#F2F2F2", text: "#000000", accent: "#000000", buttonBg: "#000000", buttonText: "#FFFFFF" },
  escuro: { bg: "#000000", text: "#FFFFFF", accent: "#FFFFFF", buttonBg: "#FFFFFF", buttonText: "#000000" },
  destaque: { bg: "#000000", text: "#FFFFFF", accent: "#FFFFFF", buttonBg: "#FFFFFF", buttonText: "#000000" },
}

export default async function testesPretoEBranco({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  const theme = [overview.main, ...overview.drafts].find((t) => t && t.name === THEME_NAME) ?? null
  if (!theme) {
    throw new Error(`Tema "${THEME_NAME}" não encontrado. Rode create-testes-theme antes.`)
  }

  const { content } = await service.getThemeContent(theme.id)
  const next = JSON.parse(JSON.stringify(content)) as ThemeContent
  for (const scheme of next.colorSchemes) {
    const colors = BLACK_AND_WHITE[scheme.id]
    if (colors) Object.assign(scheme, colors)
  }

  const saved = await service.saveContent({
    id: theme.id,
    baseVersion: content.version,
    content: next,
    force: false,
  })
  logger.info(`Tema "${THEME_NAME}" em preto e branco (versão ${saved.version}).`)
}
