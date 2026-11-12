import { getT } from "@lib/i18n/server"
import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import InteractiveLink from "@modules/common/components/interactive-link"
import ProductPreview from "@modules/products/components/product-preview"

const LIMIT = 4

/** Sem dados de venda ainda: mostra os produtos em ordem alfabética para variar em relação às Novidades. */
export default async function BestSellers({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const t = getT()
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { limit: LIMIT, order: "title" },
  })

  if (!products.length) {
    return null
  }

  return (
    <div className="border-t border-ui-border-base bg-ui-bg-subtle">
      <div className="content-container py-12 small:py-20">
        <div className="mb-8 flex items-baseline justify-between">
          <div>
            <Heading level="h2" className="text-2xl font-normal leading-8">
              {t("Best sellers")}
            </Heading>
            <Text className="txt-small mt-1 text-ui-fg-subtle">
              {t("The customer favorites this season.")}
            </Text>
          </div>
          <InteractiveLink href="/store">{t("View all")}</InteractiveLink>
        </div>
        <ul
          className="grid grid-cols-2 gap-x-6 gap-y-10 small:grid-cols-4"
          data-testid="best-sellers-list"
        >
          {products.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} isFeatured />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
