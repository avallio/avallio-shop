import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { CHECKOUT_SETTINGS_MODULE } from "../../../../../modules/checkout-settings"
import CheckoutSettingsModuleService from "../../../../../modules/checkout-settings/service"
import { CHECKOUT_SETTING_KEYS } from "../validators"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const { key } = req.params
  if (!(CHECKOUT_SETTING_KEYS as readonly string[]).includes(key)) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Configuração desconhecida: ${key}`
    )
  }
  const service = req.scope.resolve<CheckoutSettingsModuleService>(
    CHECKOUT_SETTINGS_MODULE
  )
  const [row] = await service.listCheckoutSettings({ key })
  res.json({ value: row?.value ?? null })
}
