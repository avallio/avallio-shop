import { Text } from "@modules/common/components/ui"
import { getActiveTheme } from "@lib/data/thema"
import { getPercentageDiff } from "@lib/util/get-percentage-diff"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail, { PRODUCT_IMAGE_MAX_RADIUS } from "../thumbnail"

/** Centavos menores, como no mercado. Valor inteiro sai sem centavos. */
const splitPrice = (amount: number, currency_code: string) => {
  const formatted = convertToLocale({ amount, currency_code })
  if (Number.isInteger(amount)) {
    return { main: formatted.replace(/[,.]00$/, ""), cents: undefined }
  }
  const match = formatted.match(/^(.*)[,.](\d{2})$/)
  return match ? { main: match[1], cents: match[2] } : { main: formatted, cents: undefined }
}

export default async function ProductPreview({
  product,
  hidePrice,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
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

  // Cada elemento do cartão aparece só se o tema ligar e, quando indicado, se o produto pedir.
  const theme = await getActiveTheme()
  const settings = theme?.settings
  const onSale = cheapestPrice?.price_type === "sale"
  const showPrice = !hidePrice && cheapestPrice
  const showBadge = settings?.discountBadge === true && onSale
  const installments = typeof settings?.installments === "number" ? settings.installments : 0
  const usePix = settings?.pixPrice === true
  const pixDiscount = typeof settings?.pixDiscount === "number" ? settings.pixDiscount : 5
  const freeShipping = settings?.freeShipping === true && product.metadata?.free_shipping === true
  // Canto da foto: o do tema, limitado a 12px. Sem tema, vale o máximo.
  const radius = Math.min(
    typeof settings?.cornerRadius === "number" ? settings.cornerRadius : PRODUCT_IMAGE_MAX_RADIUS,
    PRODUCT_IMAGE_MAX_RADIUS
  )

  // Preço no Pix: desconto sobre o preço cheio, com centavos arredondados.
  const fullAmount = cheapestPrice?.calculated_price_number ?? 0
  const currency = cheapestPrice?.currency_code ?? ""
  const pixAmount = usePix ? Math.round(fullAmount * (100 - pixDiscount)) / 100 : undefined
  const displayAmount = pixAmount ?? fullAmount
  const displayPrice = splitPrice(displayAmount, currency)
  const fullPrice = convertToLocale({ amount: fullAmount, currency_code: currency })
  const offPercent = onSale && showPrice ? getPercentageDiff(cheapestPrice.original_price_number, displayAmount) : undefined
  const installmentAmount =
    installments > 1 ? convertToLocale({ amount: fullAmount / installments, currency_code: currency }) : undefined

  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group block">
      <div data-testid="product-wrapper" className="flex flex-col">
        <div className="border border-ui-border-base" style={{ borderRadius: radius, overflow: "hidden" }}>
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            alt={product.title}
            size="full"
          />
        </div>

        <div className="flex flex-col gap-y-1 mt-4">
          <Text className="txt-compact-medium text-ui-fg-base line-clamp-2 min-h-[2.5rem]" data-testid="product-title">
            {product.title}
          </Text>

          {showPrice && onSale && (
            <Text className="txt-compact-small text-ui-fg-muted line-through" data-testid="original-price">
              {cheapestPrice.original_price}
            </Text>
          )}

          {showPrice && (
            <div className="flex flex-wrap items-center gap-x-2">
              <Text className="text-2xl font-semibold text-ui-fg-base" data-testid="price">
                {displayPrice.main}
                {displayPrice.cents && <sup className="text-sm">,{displayPrice.cents}</sup>}
              </Text>
              {showBadge && (
                <span className="rounded-md bg-[#00a650] px-2 py-0.5 text-xs font-bold text-white">
                  {offPercent}% OFF
                </span>
              )}
            </div>
          )}

          {showPrice && usePix && (
            <Text className="txt-compact-small font-semibold text-[#00a650]">no Pix</Text>
          )}

          {showPrice && installmentAmount && usePix && (
            <Text className="txt-compact-small text-ui-fg-subtle">
              ou {fullPrice} em {installments}x
            </Text>
          )}

          {showPrice && installmentAmount && (
            <Text className="txt-compact-small font-semibold text-[#00a650]">
              {usePix ? `${installmentAmount} sem juros` : `${installments}x ${installmentAmount} sem juros`}
            </Text>
          )}

          {freeShipping && (
            <Text className="txt-compact-small font-semibold text-[#00a650]">Frete grátis</Text>
          )}
        </div>
      </div>
    </LocalizedClientLink>
  )
}
