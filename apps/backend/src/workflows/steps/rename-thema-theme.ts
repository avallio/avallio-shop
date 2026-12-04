import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export const renameThemaThemeStep = createStep(
  "rename-thema-theme",
  async (input: { id: string; name: string }, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    const { theme, previousName } = await service.renameTheme(input)
    return new StepResponse(theme, { id: input.id, previousName })
  },
  async (undo, { container }) => {
    if (!undo) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.updateThemaThemes([{ id: undo.id, name: undo.previousName }])
  }
)
