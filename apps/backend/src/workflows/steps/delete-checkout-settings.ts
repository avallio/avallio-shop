import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { CHECKOUT_SETTINGS_MODULE } from "../../modules/checkout-settings"
import CheckoutSettingsModuleService from "../../modules/checkout-settings/service"

export const deleteCheckoutSettingsStep = createStep(
  "delete-checkout-settings",
  async (_: void, { container }) => {
    const service = container.resolve<CheckoutSettingsModuleService>(
      CHECKOUT_SETTINGS_MODULE
    )
    const rows = await service.listCheckoutSettings({}, { take: null })
    if (rows.length) {
      await service.deleteCheckoutSettings(rows.map((s) => s.id))
    }
    return new StepResponse(
      rows.length,
      rows.map((s) => ({ key: s.key, value: s.value }))
    )
  },
  async (rows, { container }) => {
    if (!rows?.length) {
      return
    }
    const service = container.resolve<CheckoutSettingsModuleService>(
      CHECKOUT_SETTINGS_MODULE
    )
    await service.createCheckoutSettings(rows)
  }
)
