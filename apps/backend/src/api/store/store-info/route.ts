import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"

/** GET /store/store-info: nome da loja cadastrado na Avallio. Público, usado quando o checkout não tem nome próprio. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(Modules.STORE) as unknown as {
    listStores: (filters: object, config: object) => Promise<{ name?: string }[]>
  }
  const [store] = await service.listStores({}, { take: 1 })
  res.json({ name: store?.name ?? "" })
}
