import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  removeCustomDomainStep,
  RemoveCustomDomainInput,
} from "./steps/remove-custom-domain"

export const removeCustomDomainWorkflow = createWorkflow(
  "remove-custom-domain",
  (input: RemoveCustomDomainInput) => {
    const updated = removeCustomDomainStep(input)
    return new WorkflowResponse(updated)
  }
)

