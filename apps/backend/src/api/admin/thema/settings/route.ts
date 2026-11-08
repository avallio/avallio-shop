import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../modules/thema"
import ThemaModuleService from "../../../../modules/thema/service"
import { saveThemaSettingsWorkflow } from "../../../../workflows/save-thema-settings"
import { PostThemaSettingsBody } from "../validators"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  res.json(await service.getSettings())
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaSettingsBody>,
  res: MedusaResponse
) {
  const { result } = await saveThemaSettingsWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.json(result)
}
