import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { deleteCheckoutSettingsStep } from "./steps/delete-checkout-settings"

export const deleteCheckoutSettingsWorkflow = createWorkflow(
  "delete-checkout-settings",
  () => {
    return new WorkflowResponse(deleteCheckoutSettingsStep())
  }
)
