import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { enableArgentinaMarketWorkflow } from "../../../../workflows/enable-argentina-market"

/**
 * GET /admin/markets/argentina
 * Tells whether selling in Argentina is turned on (region with country "ar").
 */
export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "currency_code"],
    filters: { countries: { iso_2: "ar" } },
  })

  res.status(200).json({
    enabled: regions.length > 0,
    region: regions[0] ?? null,
  })
}

/**
 * POST /admin/markets/argentina
 * Turns on selling in Argentina. Safe to call again: it does nothing when the
 * region already exists, and the Brazil region is left as it is.
 */
export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const { result } = await enableArgentinaMarketWorkflow(req.scope).run({
    input: {},
  })

  res.status(200).json(result)
}
