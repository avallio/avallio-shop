import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { publishThemaThemeStep } from "./steps/publish-thema-theme"

export const publishThemaThemeWorkflow = createWorkflow(
  "publish-thema-theme",
  (id: string) => {
    return new WorkflowResponse(publishThemaThemeStep(id))
  }
)
