/**
 * Publica o tema "Avallio" (catálogo do Thema) e liga "Usar o tema publicado na loja".
 * Idempotente: se já existe um tema com esse nome, reaproveita; se já está publicado, não mexe.
 *
 *   npx medusa exec ./src/scripts/publish-avallio-theme.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

export default async function publishAvallioTheme({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  let theme = [overview.main, ...overview.drafts].find((t) => t && t.name === "Avallio") ?? null
  if (!theme) {
    theme = await service.createTheme({ catalogId: "avallio" })
    logger.info(`Tema "${theme.name}" criado (${theme.id}).`)
  }
  if (theme.role !== "main") {
    await service.publishTheme(theme.id)
    logger.info(`Tema "${theme.name}" publicado.`)
  } else {
    logger.info(`Tema "${theme.name}" já estava publicado.`)
  }
  const settings = await service.saveSettings({ homeFromTheme: true })
  logger.info(`Tema ligado na vitrine: homeFromTheme=${settings.store.homeFromTheme}.`)
}
