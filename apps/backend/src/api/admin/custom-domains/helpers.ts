import { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"

export async function resolveStore(scope: MedusaContainer) {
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
