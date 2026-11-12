import { getT } from "@lib/i18n/server"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Hero = () => {
  const t = getT()
  return (
    <div className="w-full border-b border-ui-border-base bg-ui-bg-subtle">
      <div className="content-container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-20 text-center small:py-28">
        <span className="text-xs uppercase tracking-[0.2em] text-ui-fg-subtle">
          {t("New collection")}
        </span>
        <Heading
          level="h1"
          className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-ui-fg-base small:text-6xl"
        >
          {t("Everyday essentials, made to last")}
        </Heading>
        <Text className="max-w-xl text-ui-fg-subtle">
          {t(
            "Timeless pieces in quality fabrics, with free shipping and easy returns."
          )}
        </Text>
        <div className="mt-2 flex flex-col gap-3 xsmall:flex-row">
          <LocalizedClientLink
            href="/store"
            className="inline-flex h-11 items-center justify-center rounded-md bg-black px-6 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            {t("Shop now")}
          </LocalizedClientLink>
          <LocalizedClientLink
            href="#categories"
            className="inline-flex h-11 items-center justify-center rounded-md border border-gray-300 bg-white px-6 text-sm font-medium text-black transition-colors hover:bg-gray-50"
          >
            {t("Browse categories")}
          </LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}

export default Hero
