import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import type { IProductModuleService } from "@medusajs/framework/types"
import { restoreProductsWorkflow } from "../../../workflows/restore-products"

/**
 * GET /admin/produtos-lixeira
 * Lista os produtos excluídos (na lixeira), que ainda podem ser restaurados.
 */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const productService = req.scope.resolve<IProductModuleService>(Modules.PRODUCT)
  const [products, count] = await productService.listAndCountProducts(
    { deleted_at: { $ne: null } },
    {
      withDeleted: true,
      select: ["id", "title", "handle", "deleted_at"],
      order: { deleted_at: "DESC" },
      take: 200,
    }
  )
  res.json({ products, count })
}

/**
 * POST /admin/produtos-lixeira
 * Tira da lixeira os produtos informados em `ids`.
 */
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const body = req.body as { ids?: unknown }
  const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is string => typeof id === "string") : []
  if (ids.length === 0) {
    res.status(422).json({ message: "Nenhum produto informado para restaurar." })
    return
  }

  const { result } = await restoreProductsWorkflow(req.scope).run({
    input: { ids },
  })
  res.json({ restored: result.restored })
}
