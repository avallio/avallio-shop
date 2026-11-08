import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export const deleteThemaThemeStep = createStep(
  "delete-thema-theme",
  async (id: string, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    const removed = await service.removeTheme(id)
    return new StepResponse(removed, id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.restoreThemaThemes([id])
  }
)
