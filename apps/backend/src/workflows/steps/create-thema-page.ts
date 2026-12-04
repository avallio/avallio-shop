import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { sanitizeHtml } from "../../lib/thema/html"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService from "../../modules/thema/service"

export type CreateThemaPageInput = {
  title: string
  handle: string
  visibility: "visible" | "hidden"
  content: string
  meta_title: string
  meta_description: string
  publish_at: string | null
  template: "default"
}

export const createThemaPageStep = createStep(
  "create-thema-page",
  async (input: CreateThemaPageInput, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    // O conteúdo vem do editor de texto rico (HTML). Scripts e atributos perigosos saem antes de gravar.
    const page = await service.createThemaPages({
      ...input,
      content: sanitizeHtml(input.content),
      publish_at: input.publish_at ? new Date(input.publish_at) : null,
    })
    return new StepResponse(page, page.id)
  },
  async (createdId, { container }) => {
    if (!createdId) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.deleteThemaPages([createdId])
  }
)
