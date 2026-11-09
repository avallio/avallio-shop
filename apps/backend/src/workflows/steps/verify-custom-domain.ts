import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { CUSTOM_DOMAIN_MODULE } from "../../modules/custom-domain"
import CustomDomainModuleService from "../../modules/custom-domain/service"

export type VerifyCustomDomainInput = {
  storeId: string
}

export const verifyCustomDomainStep = createStep(
  "verify-custom-domain",
  async (input: VerifyCustomDomainInput, { container }) => {
    const service = container.resolve<CustomDomainModuleService>(
      CUSTOM_DOMAIN_MODULE
    )
    const result = await service.verifyDomain(input.storeId)
    return new StepResponse(result)
  }
)
