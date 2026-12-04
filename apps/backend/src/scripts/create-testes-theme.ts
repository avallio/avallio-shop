/**
 * Cria o tema "Testes" a partir do tema padrão "Avallio" (catálogo), como rascunho para edição.
 * Idempotente: se já existe um tema com esse nome, não cria outro.
 *
 *   npx medusa exec ./src/scripts/create-testes-theme.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

const THEME_NAME = "Testes"

export default async function createTestesTheme({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  const existing = [overview.main, ...overview.drafts].find((t) => t && t.name === THEME_NAME) ?? null
  if (existing) {
    logger.info(`Tema "${THEME_NAME}" já existe (${existing.id}).`)
    return
  }

  const created = await service.createTheme({ catalogId: "avallio" })
  await service.renameTheme({ id: created.id, name: THEME_NAME })
  logger.info(`Tema "${THEME_NAME}" criado como rascunho (${created.id}).`)
}
