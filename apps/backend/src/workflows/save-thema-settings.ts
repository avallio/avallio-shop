import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { SettingsInput } from "../modules/thema/service"
import { saveThemaSettingsStep } from "./steps/save-thema-settings"

export const saveThemaSettingsWorkflow = createWorkflow(
  "save-thema-settings",
  (input: SettingsInput) => {
    return new WorkflowResponse(saveThemaSettingsStep(input))
  }
)
