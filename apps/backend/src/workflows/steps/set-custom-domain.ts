import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { CUSTOM_DOMAIN_MODULE } from "../../modules/custom-domain"
import CustomDomainModuleService from "../../modules/custom-domain/service"

export type SetCustomDomainInput = {
  storeId: string
  domain: string
}

export const setCustomDomainStep = createStep(
  "set-custom-domain",
  async (input: SetCustomDomainInput, { container }) => {
    const service = container.resolve<CustomDomainModuleService>(
      CUSTOM_DOMAIN_MODULE
    )
    const previous = await service.getOrCreateStoreDomain(input.storeId)
    const updated = await service.setCustomDomain(input.storeId, input.domain)

    return new StepResponse(updated, {
      storeId: input.storeId,
      previousDomain: previous.custom_domain,
    })
  },
  async (compensationData, { container }) => {
    if (!compensationData?.storeId) {
      return
    }
    const service = container.resolve<CustomDomainModuleService>(
      CUSTOM_DOMAIN_MODULE
    )
    if (compensationData.previousDomain) {
      await service.setCustomDomain(
        compensationData.storeId,
        compensationData.previousDomain
      )
    } else {
      await service.removeCustomDomain(compensationData.storeId)
    }
  }
)
