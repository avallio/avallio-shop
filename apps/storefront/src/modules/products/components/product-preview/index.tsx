import { Text } from "@modules/common/components/ui"
import { getActiveTheme } from "@lib/data/thema"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  isFeatured,
  hidePrice,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  hidePrice?: boolean
  region: HttpTypes.StoreRegion
}) {
  // const pricedProduct = await listProducts({
  //   regionId: region.id,
  //   queryParams: { id: [product.id!] },
  // }).then(({ response }) => response.products[0])

  // if (!pricedProduct) {
  //   return null
  // }

  const { cheapestPrice } = getProductPrice({
    product,
  })

  // Selo e parcelas só aparecem com o tema ligado na loja e se o tema pedir.
  const theme = await getActiveTheme()
  const onSale = cheapestPrice?.price_type === "sale"
  const showBadge = theme?.settings.discountBadge === true && onSale
  const installments = typeof theme?.settings.installments === "number" ? theme.settings.installments : 0
  const radius = typeof theme?.settings.cornerRadius === "number" ? theme.settings.cornerRadius : undefined
  const showPrice = !hidePrice && cheapestPrice

  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group">
      <div data-testid="product-wrapper" className="relative">
        <div style={radius !== undefined ? { borderRadius: radius, overflow: "hidden" } : undefined}>
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            alt={product.title}
            size="full"
            isFeatured={isFeatured}
          />
        </div>
        {showBadge && (
          <span className="absolute left-3 top-3 bg-white px-2 py-1 text-xs font-semibold text-black">
            {cheapestPrice.percentage_diff}% OFF
          </span>
        )}
        <div className="flex txt-compact-medium mt-4 justify-between">
          <Text className="text-ui-fg-subtle" data-testid="product-title">
            {product.title}
          </Text>
          <div className="flex items-center gap-x-2">
            {showPrice && <PreviewPrice price={cheapestPrice} />}
          </div>
        </div>
        {showPrice && installments > 1 && (
          <Text className="txt-compact-small text-ui-fg-subtle mt-1">
            Até {installments}x de{" "}
            {convertToLocale({
              amount: cheapestPrice.calculated_price_number / installments,
              currency_code: cheapestPrice.currency_code,
            })}{" "}
            sem juros
          </Text>
        )}
      </div>
    </LocalizedClientLink>
  )
}
