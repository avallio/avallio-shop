/**
 * Publica os produtos em rascunho (status "draft") e vincula todos os produtos
 * a todos os canais de venda. Por padrão só mostra a contagem; para aplicar:
 *
 *   APPLY=1 npx medusa exec ./src/scripts/activate-all-products.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

export default async function activateAllProducts({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productService = container.resolve(Modules.PRODUCT)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)

  const products = await productService.listProducts(
    {},
    { select: ["id", "title", "status"], take: null }
  )
  const drafts = products.filter((p) => p.status === "draft")
  logger.info(`Produtos: ${products.length} no total, ${drafts.length} em rascunho.`)

  const { data: channels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const { data: linked } = await query.graph({
    entity: "product",
    fields: ["id", "sales_channels.id"],
  })
  const missingLinks = linked.flatMap((product) => {
    const linkedIds = new Set((product.sales_channels ?? []).map((c) => c?.id).filter(Boolean))
    return channels
      .filter((channel) => !linkedIds.has(channel.id))
      .map((channel) => ({
        [Modules.PRODUCT]: { product_id: product.id },
        [Modules.SALES_CHANNEL]: { sales_channel_id: channel.id },
      }))
  })
  logger.info(
    `Canais: ${channels.length}. Vínculos produto-canal que faltam: ${missingLinks.length}.`
  )

  if (process.env.APPLY !== "1") {
    logger.info("Modo simulação. Rode com APPLY=1 para aplicar.")
    return
  }

  if (drafts.length) {
    await updateProductsWorkflow(container).run({
      input: {
        products: drafts.map((p) => ({ id: p.id, status: "published" as const })),
      },
    })
    logger.info(`${drafts.length} produtos publicados.`)
  }
  if (missingLinks.length) {
    await link.create(missingLinks)
    logger.info(`${missingLinks.length} vínculos produto-canal criados.`)
  }
}
