import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createThemaThemeStep,
  CreateThemaThemeInput,
} from "./steps/create-thema-theme"

export const createThemaThemeWorkflow = createWorkflow(
  "create-thema-theme",
  (input: CreateThemaThemeInput) => {
    return new WorkflowResponse(createThemaThemeStep(input))
  }
)
