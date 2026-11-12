import { getT } from "@lib/i18n/server"
import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { Heading } from "@modules/common/components/ui"
import InteractiveLink from "@modules/common/components/interactive-link"
import ProductPreview from "@modules/products/components/product-preview"

const LIMIT = 8

export default async function NewArrivals({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const t = getT()
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { limit: LIMIT, order: "-created_at" },
  })

  if (!products.length) {
    return null
  }

  return (
    <div className="border-t border-ui-border-base">
      <div className="content-container py-12 small:py-20">
        <div className="mb-8 flex items-baseline justify-between">
          <Heading level="h2" className="text-2xl font-normal leading-8">
            {t("New arrivals")}
          </Heading>
          <InteractiveLink href="/store">{t("View all")}</InteractiveLink>
        </div>
        <ul
          className="grid grid-cols-2 gap-x-6 gap-y-10 small:grid-cols-4"
          data-testid="new-arrivals-list"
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
