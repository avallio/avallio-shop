import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { notifyUnavailableProductsWorkflow } from "../../../workflows/notify-unavailable-products"

/**
 * POST /admin/produtos-avisar-clientes
 * Envia email aos clientes com pedido em aberto que contém os produtos `ids` (indisponíveis).
 */
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const body = req.body as { ids?: unknown }
  const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is string => typeof id === "string") : []
  if (ids.length === 0) {
    res.status(422).json({ message: "Nenhum produto informado." })
    return
  }

  const { result } = await notifyUnavailableProductsWorkflow(req.scope).run({
    input: { product_ids: ids },
  })
  res.json(result)
}
