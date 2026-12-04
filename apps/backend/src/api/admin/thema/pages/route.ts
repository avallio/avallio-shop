import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../modules/thema"
import ThemaModuleService from "../../../../modules/thema/service"
import { createThemaPageWorkflow } from "../../../../workflows/create-thema-page"
import { PostThemaPageBody } from "../validators"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  const pages = await service.listThemaPages(
    {},
    { order: { updated_at: "DESC" } }
  )
  res.json({ pages })
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaPageBody>,
  res: MedusaResponse
) {
  const { result } = await createThemaPageWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.status(201).json({ page: result })
}
