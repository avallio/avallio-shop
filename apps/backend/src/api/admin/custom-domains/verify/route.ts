import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { verifyCustomDomainWorkflow } from "../../../../workflows/verify-custom-domain"
import { resolveStore } from "../helpers"

/**
 * POST /admin/custom-domains/verify
 * Executa a checagem ativa de DNS nos servidores autoritativos para os registros
 * TXT, CNAME e A via workflow. Atualiza o status no banco de dados e retorna o diagnóstico.
 */
export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const store = await resolveStore(req.scope)

  const { result } = await verifyCustomDomainWorkflow(req.scope).run({
    input: {
      storeId: store.id,
    },
  })

  res.status(200).json(result)
}
