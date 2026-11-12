import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../../modules/thema"
import ThemaModuleService from "../../../../../modules/thema/service"

/** Rascunho de pré-visualização do editor. Só quem tem o token (gerado no painel) chega aqui. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  const preview = await service.getPreview(req.params.token)
  if (!preview) {
    res.status(404).json({ message: "Pré-visualização não encontrada ou expirada." })
    return
  }
  res.setHeader("Cache-Control", "no-store")
  res.json({ preview })
}
