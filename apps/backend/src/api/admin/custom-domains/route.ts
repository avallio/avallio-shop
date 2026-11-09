import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { CUSTOM_DOMAIN_MODULE } from "../../../modules/custom-domain"
import CustomDomainModuleService from "../../../modules/custom-domain/service"
import { removeCustomDomainWorkflow } from "../../../workflows/remove-custom-domain"
import { setCustomDomainWorkflow } from "../../../workflows/set-custom-domain"
import { PostCustomDomainBody } from "./validators"

async function resolveStore(scope: any) {
  const storeService = scope.resolve(Modules.STORE)
  const [store] = await storeService.listStores({}, { take: 1 })
  if (!store) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "Nenhuma loja encontrada para vincular o domínio."
    )
  }
  return store
}

/**
 * GET /admin/custom-domains
 * Retorna as configurações de domínio da loja (domínio padrão, customizado atual,
 * status da validação e tabela com as instruções de DNS necessárias).
 */
export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const store = await resolveStore(req.scope)
  const service = req.scope.resolve<CustomDomainModuleService>(
    CUSTOM_DOMAIN_MODULE
  )

  const domainConfig = await service.getOrCreateStoreDomain(
    store.id,
    store.name
  )

  res.status(200).json({
    domain_config: domainConfig,
  })
}

/**
 * POST /admin/custom-domains
 * Cadastra ou atualiza o domínio customizado via workflow (validação FQDN,
 * token de validação TXT e geração de apontamentos DNS).
 */
export async function POST(
  req: AuthenticatedMedusaRequest<PostCustomDomainBody>,
  res: MedusaResponse
) {
  const store = await resolveStore(req.scope)
  const domainInput = req.body?.domain || (req.validatedBody as any)?.domain

  if (!domainInput) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "O campo 'domain' é obrigatório."
    )
  }

  const { result } = await setCustomDomainWorkflow(req.scope).run({
    input: {
      storeId: store.id,
      domain: domainInput,
    },
  })

  res.status(200).json({
    domain_config: result,
  })
}

/**
 * DELETE /admin/custom-domains
 * Remove o domínio customizado via workflow e reativa o domínio padrão do sistema.
 */
export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const store = await resolveStore(req.scope)

  const { result } = await removeCustomDomainWorkflow(req.scope).run({
    input: {
      storeId: store.id,
    },
  })

  res.status(200).json({
    domain_config: result,
    message: "Domínio customizado removido com sucesso. Retornado ao domínio padrão do sistema.",
  })
}
