import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export const deleteThemaPageStep = createStep(
  "delete-thema-page",
  async (id: string, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.deleteThemaPages([id])
    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.restoreThemaPages([id])
  }
)
