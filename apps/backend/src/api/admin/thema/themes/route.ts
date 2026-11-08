import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../modules/thema"
import ThemaModuleService from "../../../../modules/thema/service"
import { createThemaThemeWorkflow } from "../../../../workflows/create-thema-theme"
import { PostThemaThemeBody } from "../validators"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  res.json(await service.getOverview())
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaThemeBody>,
  res: MedusaResponse
) {
  const { result } = await createThemaThemeWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.status(201).json({ theme: result })
}
