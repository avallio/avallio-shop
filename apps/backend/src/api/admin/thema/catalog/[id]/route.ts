import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../../modules/thema"
import ThemaModuleService from "../../../../../modules/thema/service"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  res.json(await service.getCatalogContent(req.params.id))
}
