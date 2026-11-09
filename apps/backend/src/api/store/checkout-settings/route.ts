import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CHECKOUT_SETTINGS_MODULE } from "../../../modules/checkout-settings"
import CheckoutSettingsModuleService from "../../../modules/checkout-settings/service"

/**
 * GET /store/checkout-settings
 * Retorna as configurações públicas de checkout (aparência, CSS personalizado,
 * cabeçalho e rodapé) para estilizar o checkout na vitrine.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<CheckoutSettingsModuleService>(
    CHECKOUT_SETTINGS_MODULE
  )
  const rows = await service.listCheckoutSettings(
    {
      key: [
        "checkout-appearance-settings:v1",
        "checkout-header-settings:v1",
        "checkout-footer-settings:v1",
        "checkout-summary-settings:v1",
      ],
    },
    { take: null }
  )

  res.status(200).json({
    settings: Object.fromEntries(rows.map((s) => [s.key, s.value])),
  })
}

