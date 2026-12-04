import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { restoreProductsStep, RestoreProductsStepInput } from "./steps/restore-products"

export const restoreProductsWorkflow = createWorkflow(
  "restore-products",
  (input: RestoreProductsStepInput) => {
    const result = restoreProductsStep(input)
    return new WorkflowResponse(result)
  }
)
