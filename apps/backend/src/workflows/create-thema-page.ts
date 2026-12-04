import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createThemaPageStep,
  CreateThemaPageInput,
} from "./steps/create-thema-page"

export const createThemaPageWorkflow = createWorkflow(
  "create-thema-page",
  (input: CreateThemaPageInput) => {
    return new WorkflowResponse(createThemaPageStep(input))
  }
)
