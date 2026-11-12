import { getT } from "@lib/i18n/server"
import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/** Imagem ao lado de um texto sobre a marca. A foto vem do produto mais recente. */
export default async function BrandStory({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const t = getT()
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { limit: 1, order: "-created_at", fields: "thumbnail" },
  })
  const image = products[0]?.thumbnail

  return (
    <div className="content-container grid items-center gap-10 py-12 small:grid-cols-2 small:gap-16 small:py-20">
      <div className="relative aspect-[4/5] overflow-hidden rounded-large bg-ui-bg-subtle">
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center"
          />
        )}
      </div>
      <div className="flex flex-col items-start">
        <span className="text-xs uppercase tracking-[0.2em] text-ui-fg-subtle">
          {t("Our story")}
        </span>
        <Heading level="h2" className="mt-3 text-3xl font-semibold tracking-tight">
          {t("Fewer pieces, better made")}
        </Heading>
        <Text className="mt-4 text-ui-fg-subtle">
          {t(
            "Avallio was born from a simple idea: a wardrobe of essentials that last. We choose quality fabrics, cut generously and finish by hand, so each piece gets better with time."
          )}
        </Text>
        <Text className="mt-3 text-ui-fg-subtle">
          {t(
            "Every order ships from Brazil with carbon-neutral delivery and plastic-free packaging."
          )}
        </Text>
        <LocalizedClientLink
          href="/store"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-md border border-gray-300 bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-gray-50"
        >
          {t("Discover the collection")}
        </LocalizedClientLink>
      </div>
    </div>
  )
}
