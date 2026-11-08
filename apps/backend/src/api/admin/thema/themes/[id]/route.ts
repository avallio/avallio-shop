import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { deleteThemaThemeWorkflow } from "../../../../../workflows/delete-thema-theme"

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const { result } = await deleteThemaThemeWorkflow(req.scope).run({
    input: req.params.id,
  })
  res.json({ deleted: true, theme: result })
}
