import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { renameThemaThemeStep } from "./steps/rename-thema-theme"

export const renameThemaThemeWorkflow = createWorkflow(
  "rename-thema-theme",
  (input: { id: string; name: string }) => {
    return new WorkflowResponse(renameThemaThemeStep(input))
  }
)
