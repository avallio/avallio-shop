import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export type SaveThemaContentInput = {
  id: string
  baseVersion: number
  content: unknown
  force: boolean
}

export const saveThemaContentStep = createStep(
  "save-thema-content",
  async (input: SaveThemaContentInput, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    const { previous, ...saved } = await service.saveContent(input)
    return new StepResponse(saved, previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.restoreContent(previous)
  }
)
