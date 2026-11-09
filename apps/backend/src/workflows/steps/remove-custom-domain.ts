import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { CUSTOM_DOMAIN_MODULE } from "../../modules/custom-domain"
import CustomDomainModuleService from "../../modules/custom-domain/service"

export type RemoveCustomDomainInput = {
  storeId: string
}

export const removeCustomDomainStep = createStep(
  "remove-custom-domain",
  async (input: RemoveCustomDomainInput, { container }) => {
    const service = container.resolve<CustomDomainModuleService>(
      CUSTOM_DOMAIN_MODULE
    )
    const previous = await service.getOrCreateStoreDomain(input.storeId)
    const updated = await service.removeCustomDomain(input.storeId)

    return new StepResponse(updated, {
      storeId: input.storeId,
      previousDomain: previous.custom_domain,
    })
  },
  async (compensationData, { container }) => {
    if (!compensationData?.storeId || !compensationData.previousDomain) {
      return
    }
    const service = container.resolve<CustomDomainModuleService>(
      CUSTOM_DOMAIN_MODULE
    )
    await service.setCustomDomain(
      compensationData.storeId,
      compensationData.previousDomain
    )
  }
)
