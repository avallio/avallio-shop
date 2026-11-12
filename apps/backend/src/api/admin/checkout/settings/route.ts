import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { CHECKOUT_SETTINGS_MODULE } from "../../../../modules/checkout-settings"
import CheckoutSettingsModuleService from "../../../../modules/checkout-settings/service"
import { deleteCheckoutSettingsWorkflow } from "../../../../workflows/delete-checkout-settings"
import { upsertCheckoutSettingsWorkflow } from "../../../../workflows/upsert-checkout-settings"
import { PostCheckoutSettingsBody } from "./validators"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<CheckoutSettingsModuleService>(
    CHECKOUT_SETTINGS_MODULE
  )
  const rows = await service.listCheckoutSettings({}, { take: null })
  res.json({
    settings: Object.fromEntries(rows.map((s) => [s.key, s.value])),
  })
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostCheckoutSettingsBody>,
  res: MedusaResponse
) {
  const { result } = await upsertCheckoutSettingsWorkflow(req.scope).run({
    input: req.validatedBody.settings,
  })
  res.json({ settings: result })
}

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  await deleteCheckoutSettingsWorkflow(req.scope).run()
  res.json({ deleted: true })
}
