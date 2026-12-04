import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { deleteThemaPageStep } from "./steps/delete-thema-page"

export const deleteThemaPageWorkflow = createWorkflow(
  "delete-thema-page",
  (id: string) => {
    return new WorkflowResponse(deleteThemaPageStep(id))
  }
)
