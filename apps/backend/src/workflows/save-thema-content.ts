import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  saveThemaContentStep,
  SaveThemaContentInput,
} from "./steps/save-thema-content"

export const saveThemaContentWorkflow = createWorkflow(
  "save-thema-content",
  (input: SaveThemaContentInput) => {
    return new WorkflowResponse(saveThemaContentStep(input))
  }
)
