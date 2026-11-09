import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  setCustomDomainStep,
  SetCustomDomainInput,
} from "./steps/set-custom-domain"

export const setCustomDomainWorkflow = createWorkflow(
  "set-custom-domain",
  (input: SetCustomDomainInput) => {
    const updated = setCustomDomainStep(input)
    return new WorkflowResponse(updated)
  }
)

