import { getT } from "@lib/i18n/server"
import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/** Dois banners lado a lado, com a foto de um produto da loja em cada um. */
export default async function SplitBanners({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const t = getT()
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { limit: 2, order: "title", fields: "thumbnail,handle" },
  })

  if (products.length < 2) {
    return null
  }

  const banners = [
    {
      eyebrow: t("Limited time"),
      heading: t("Winter collection"),
      text: t("Warm layers for the cold days ahead."),
      cta: t("Shop the collection"),
      product: products[0],
    },
    {
      eyebrow: t("Best value"),
      heading: t("Everyday basics"),
      text: t("The pieces you reach for every morning."),
      cta: t("Shop basics"),
      product: products[1],
    },
  ]

  return (
    <div className="content-container grid gap-6 pb-12 small:grid-cols-2 small:pb-20">
      {banners.map((banner) => (
        <LocalizedClientLink
          key={banner.heading}
          href="/store"
          className="group relative block aspect-[4/3] overflow-hidden rounded-large bg-ui-bg-subtle"
        >
          {banner.product.thumbnail && (
            <Image
              src={banner.product.thumbnail}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center opacity-90 transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white small:p-8">
            <span className="text-xs uppercase tracking-[0.2em] opacity-80">
              {banner.eyebrow}
            </span>
            <Heading level="h3" className="mt-2 text-2xl font-semibold">
              {banner.heading}
            </Heading>
            <Text className="mt-1 opacity-90">{banner.text}</Text>
            <span className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
              {banner.cta}
            </span>
          </div>
        </LocalizedClientLink>
      ))}
    </div>
  )
}
