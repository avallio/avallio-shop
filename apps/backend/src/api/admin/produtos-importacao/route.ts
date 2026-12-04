import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { createProductsWorkflow } from "@medusajs/medusa/core-flows"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import type { CreateProductWorkflowInputDTO, IFileModuleService } from "@medusajs/framework/types"
import { buildProducts } from "../../../lib/product-import/build-products"
import { parseCsv } from "../../../lib/product-import/csv"
import { storeProductImage } from "../../../lib/product-import/images"
import { fromShopifyExport } from "../../../lib/product-import/shopify"
import { PostProductImportBody } from "./validators"

/**
 * POST /admin/produtos-importacao
 * Recebe o CSV do modelo, baixa as fotos para o armazenamento da loja e cria todos os produtos
 * de uma vez. Se alguma linha tiver erro, nada é criado e a resposta (422) lista linha, coluna e motivo.
 */
export async function POST(
  req: AuthenticatedMedusaRequest<PostProductImportBody>,
  res: MedusaResponse
) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const [{ data: salesChannels }, { data: shippingProfiles }, { data: collections }, { data: products }] =
    await Promise.all([
      query.graph({ entity: "sales_channel", fields: ["id"] }),
      query.graph({ entity: "shipping_profile", fields: ["id"] }),
      query.graph({ entity: "product_collection", fields: ["id", "title"] }),
      query.graph({ entity: "product", fields: ["handle", "variants.sku"] }),
    ])

  const salesChannel = salesChannels[0]
  const shippingProfile = shippingProfiles[0]
  if (!salesChannel || !shippingProfile) {
    res.status(422).json({
      errors: [{ line: 0, field: "", message: "A loja não tem canal de venda ou perfil de entrega." }],
    })
    return
  }

  const { products: entries, errors } = buildProducts(fromShopifyExport(parseCsv(req.validatedBody.fileContent)), {
    salesChannelId: salesChannel.id,
    shippingProfileId: shippingProfile.id,
    collectionIds: new Map(collections.map((collection) => [collection.title.toLowerCase(), collection.id])),
    takenHandles: new Set(products.map((product) => product.handle).filter(Boolean)),
    takenSkus: new Set(
      products
        .flatMap((product) => (product.variants ?? []).map((variant) => variant?.sku))
        .filter((sku): sku is string => Boolean(sku))
    ),
  })

  if (errors.length) {
    res.status(422).json({ errors })
    return
  }
  if (!entries.length) {
    res.status(422).json({
      errors: [{ line: 0, field: "", message: "Nenhum produto encontrado no arquivo." }],
    })
    return
  }

  // Sequencial: um CDN lento não deve receber dezenas de downloads ao mesmo tempo.
  const fileService = req.scope.resolve<IFileModuleService>(Modules.FILE)
  const rows: Record<string, unknown>[] = []
  for (const { line, product } of entries) {
    const [image] = product.images as { url: string }[]
    if (!image) {
      rows.push(product)
      continue
    }
    try {
      const url = await storeProductImage(fileService, image.url, String(product.handle))
      rows.push({ ...product, thumbnail: url, images: [{ url }] })
    } catch (err) {
      errors.push({
        line,
        field: "imagem_url",
        message: `Não foi possível baixar a imagem: ${err instanceof Error ? err.message : String(err)}`,
      })
    }
  }

  if (errors.length) {
    res.status(422).json({ errors })
    return
  }

  await createProductsWorkflow(req.scope).run({
    input: { products: rows as unknown as CreateProductWorkflowInputDTO[] },
  })

  res.status(201).json({ created: rows.length })
}
