import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { deleteThemaPageWorkflow } from "../../../../../workflows/delete-thema-page"

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  await deleteThemaPageWorkflow(req.scope).run({
    input: req.params.id,
  })
  res.json({ deleted: true, id: req.params.id })
}
