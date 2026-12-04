import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  findOpenOrdersForProductsStep,
  sendUnavailableProductsEmailsStep,
} from "./steps/notify-unavailable-products"

export interface NotifyUnavailableProductsInput {
  product_ids: string[]
}

export const notifyUnavailableProductsWorkflow = createWorkflow(
  "notify-unavailable-products",
  (input: NotifyUnavailableProductsInput) => {
    const targets = findOpenOrdersForProductsStep(input)
    const result = sendUnavailableProductsEmailsStep(targets)
    return new WorkflowResponse(result)
  }
)
