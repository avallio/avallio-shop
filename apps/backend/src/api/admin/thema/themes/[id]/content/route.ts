import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../../../modules/thema"
import ThemaModuleService from "../../../../../../modules/thema/service"
import { saveThemaContentWorkflow } from "../../../../../../workflows/save-thema-content"
import { PostThemaContentBody } from "../../../validators"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  res.json(await service.getThemeContent(req.params.id))
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaContentBody>,
  res: MedusaResponse
) {
  const { baseVersion, content, force } = req.validatedBody
  const { result } = await saveThemaContentWorkflow(req.scope).run({
    input: { id: req.params.id, baseVersion, content, force: force ?? false },
  })
  res.json(result)
}
