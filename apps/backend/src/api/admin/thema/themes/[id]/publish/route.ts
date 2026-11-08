import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { publishThemaThemeWorkflow } from "../../../../../../workflows/publish-thema-theme"

export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const { result } = await publishThemaThemeWorkflow(req.scope).run({
    input: req.params.id,
  })
  res.json({ theme: result })
}
