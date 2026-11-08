import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export const publishThemaThemeStep = createStep(
  "publish-thema-theme",
  async (id: string, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    const { theme, previousMainId } = await service.publishTheme(id)
    return new StepResponse(theme, { id, previousMainId })
  },
  async (undo, { container }) => {
    if (!undo) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    // Nesta ordem: o índice único não aceita dois publicados nem por um instante.
    await service.updateThemaThemes([{ id: undo.id, role: "unpublished" }])
    if (undo.previousMainId) {
      await service.updateThemaThemes([{ id: undo.previousMainId, role: "main" }])
    }
  }
)
