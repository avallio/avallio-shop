import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  verifyCustomDomainStep,
  VerifyCustomDomainInput,
} from "./steps/verify-custom-domain"

export const verifyCustomDomainWorkflow = createWorkflow(
  "verify-custom-domain",
  (input: VerifyCustomDomainInput) => {
    const result = verifyCustomDomainStep(input)
    return new WorkflowResponse(result)
  }
)

