import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { CHECKOUT_SETTINGS_MODULE } from "../../modules/checkout-settings"
import CheckoutSettingsModuleService, {
  CheckoutSettingValues,
} from "../../modules/checkout-settings/service"

export const upsertCheckoutSettingsStep = createStep(
  "upsert-checkout-settings",
  async (values: CheckoutSettingValues, { container }) => {
    const service = container.resolve<CheckoutSettingsModuleService>(
      CHECKOUT_SETTINGS_MODULE
    )
    const existing = await service.upsertValues(values)
    const previous: CheckoutSettingValues = Object.fromEntries(
      existing.map((s) => [s.key, s.value])
    )
    const created = Object.keys(values).filter((key) => !(key in previous))
    return new StepResponse(values, { previous, created })
  },
  async (undo, { container }) => {
    if (!undo) {
      return
    }
    const service = container.resolve<CheckoutSettingsModuleService>(
      CHECKOUT_SETTINGS_MODULE
    )
    if (undo.created.length) {
      await service.deleteCheckoutSettings({ key: undo.created })
    }
    await service.upsertValues(undo.previous)
  }
)
