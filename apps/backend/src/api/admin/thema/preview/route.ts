import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { THEMA_MODULE } from "../../../../modules/thema"
import ThemaModuleService from "../../../../modules/thema/service"
import { PostThemaPreviewBody } from "../validators"

/**
 * Grava o rascunho que o editor está mostrando, para a vitrine desenhá-lo dentro do quadro de pré-visualização.
 * É um dado descartável (some em 24 h) e não passa por workflow: não há nada a desfazer.
 */
export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaPreviewBody>,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  res.json(await service.savePreview(req.validatedBody))
}
