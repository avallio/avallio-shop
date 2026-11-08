import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../modules/thema"
import ThemaModuleService from "../../../modules/thema/service"

/** Tema publicado para a vitrine. Sem dados da loja e sem senha. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  res.json({ published: await service.getPublishedTheme() })
}