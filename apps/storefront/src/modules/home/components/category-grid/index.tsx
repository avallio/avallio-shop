import { getT } from "@lib/i18n/server"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import InteractiveLink from "@modules/common/components/interactive-link"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

const MAX_CATEGORIES = 4

/** Uma foto por categoria: o primeiro produto dela. */
async function categoryImage(
  category: HttpTypes.StoreProductCategory,
  regionId: string
) {
  const {
    response: { products },
  } = await listProducts({
    regionId,
    queryParams: { category_id: [category.id], limit: 1, fields: "thumbnail" },
  })
  return products[0]?.thumbnail ?? null
}

export default async function CategoryGrid({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const t = getT()
  const categories = (
    await listCategories({ fields: "id,name,handle,parent_category_id" })
  )
    .filter((c) => !c.parent_category_id)
    .slice(0, MAX_CATEGORIES)

  if (!categories.length) {
    return null
  }

  const thumbnails = await Promise.all(
    categories.map((c) => categoryImage(c, region.id))
  )

  return (
    <div id="categories" className="content-container py-12 small:py-20">
      <div className="mb-8 flex items-baseline justify-between">
        <Heading level="h2" className="text-2xl font-normal leading-8">
          {t("Shop by category")}
        </Heading>
        <InteractiveLink href="/store">{t("View all")}</InteractiveLink>
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-8 small:grid-cols-4">
        {categories.map((category, i) => (
          <li key={category.id}>
            <LocalizedClientLink
              href={`/categories/${category.handle}`}
              className="group block"
            >
              <Thumbnail thumbnail={thumbnails[i]} alt="" size="full" isFeatured />
              <Text className="txt-compact-medium mt-4 text-ui-fg-base group-hover:underline">
                {category.name}
              </Text>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
