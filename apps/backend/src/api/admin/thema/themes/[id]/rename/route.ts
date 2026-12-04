import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { renameThemaThemeWorkflow } from "../../../../../../workflows/rename-thema-theme"
import { PostThemaRenameBody } from "../../../validators"

export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaRenameBody>,
  res: MedusaResponse
) {
  const { result } = await renameThemaThemeWorkflow(req.scope).run({
    input: { id: req.params.id, name: req.validatedBody.name },
  })
  res.json({ theme: result })
}
