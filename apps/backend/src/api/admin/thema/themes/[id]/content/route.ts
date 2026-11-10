import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { THEMA_MODULE } from "../../../../../../modules/thema"
import ThemaModuleService from "../../../../../../modules/thema/service"
import { saveThemaContentWorkflow } from "../../../../../../workflows/save-thema-content"
import { PostThemaContentBody } from "../../../validators"

/** Coleções da loja: o editor lista essas e o servidor confere cada uma ao salvar. */
async function storeCollections(req: AuthenticatedMedusaRequest) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle", "title"],
  })
  return data as { id: string; handle: string; title: string }[]
}

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const service = req.scope.resolve<ThemaModuleService>(THEMA_MODULE)
  const collections = (await storeCollections(req)).map(({ handle, title }) => ({ handle, title }))
  res.json({ ...(await service.getThemeContent(req.params.id)), collections })
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostThemaContentBody>,
  res: MedusaResponse
) {
  const { baseVersion, content, force } = req.validatedBody

  // Coleção escolhida no editor precisa existir na loja, senão a vitrine ficaria vazia sem aviso.
  const handles = new Set((await storeCollections(req)).map((c) => c.handle))
  const sections = Object.values(content.templates as Record<string, { type: string; settings: Record<string, unknown> }[]>).flat()
  const missing = sections
    .filter((s) => s.type === "featured-collection")
    .map((s) => String(s.settings.collection))
    .filter((h) => h !== "latest" && h !== "all" && !handles.has(h))
  if (missing.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `thema_invalid_content: Coleção não existe na loja: ${[...new Set(missing)].join(", ")}.`
    )
  }

  const { result } = await saveThemaContentWorkflow(req.scope).run({
    input: { id: req.params.id, baseVersion, content, force: force ?? false },
  })
  res.json(result)
}
