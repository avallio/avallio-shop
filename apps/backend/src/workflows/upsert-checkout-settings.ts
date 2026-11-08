import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { CheckoutSettingValues } from "../modules/checkout-settings/service"
import { upsertCheckoutSettingsStep } from "./steps/upsert-checkout-settings"

export const upsertCheckoutSettingsWorkflow = createWorkflow(
  "upsert-checkout-settings",
  (values: CheckoutSettingValues) => {
    return new WorkflowResponse(upsertCheckoutSettingsStep(values))
  }
)
