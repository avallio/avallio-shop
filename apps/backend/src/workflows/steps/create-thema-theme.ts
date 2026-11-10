import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export type CreateThemaThemeInput = { duplicateFrom?: string; catalogId?: string; import?: Record<string, unknown> }

export const createThemaThemeStep = createStep(
  "create-thema-theme",
  async (input: CreateThemaThemeInput, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    const theme = await service.createTheme(input)
    return new StepResponse(theme, theme.id)
  },
  async (createdId, { container }) => {
    if (!createdId) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.deleteThemaThemes([createdId])
  }
)
