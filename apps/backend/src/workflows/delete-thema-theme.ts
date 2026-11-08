import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { deleteThemaThemeStep } from "./steps/delete-thema-theme"

export const deleteThemaThemeWorkflow = createWorkflow(
  "delete-thema-theme",
  (id: string) => {
    return new WorkflowResponse(deleteThemaThemeStep(id))
  }
)
