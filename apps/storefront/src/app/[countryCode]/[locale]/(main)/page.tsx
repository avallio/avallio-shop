import { setRequestLocale } from "@lib/i18n/server"
import { createT, LOCALES } from "@lib/i18n/config"
import { Metadata } from "next"

import Benefits from "@modules/home/components/benefits"
import BestSellers from "@modules/home/components/best-sellers"
import BrandStory from "@modules/home/components/brand-story"
import CategoryGrid from "@modules/home/components/category-grid"
import Faq from "@modules/home/components/faq"
import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import NewArrivals from "@modules/home/components/new-arrivals"
import Newsletter from "@modules/home/components/newsletter"
import SplitBanners from "@modules/home/components/split-banners"
import Testimonials from "@modules/home/components/testimonials"
import { listCollections } from "@lib/data/collections"
import { getPublishedTheme } from "@lib/data/thema"
import { getRegion, listRegions } from "@lib/data/regions"
import ThemaSections from "@modules/thema/components/sections"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ locale: string; countryCode: string }>
}): Promise<Metadata> {
  const { countryCode, locale } = await props.params
  const t = createT(locale)
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  return {
    title: {
      absolute: "Avallio Shop",
    },
    description: t("Online store Avallio Shop."),
    alternates: {
      canonical: `${origin}/${countryCode}/${locale}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).flatMap((code) =>
            LOCALES.map((language) => [
              `${language}-${code.toUpperCase()}`,
              `${origin}/${code}/${language}`,
            ])
          )
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ locale: string; countryCode: string }>
}) {
  setRequestLocale((await props.params).locale)
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const { collections } = await listCollections({
    fields: "id, handle, title",
  })

  if (!collections || !region) {
    return null
  }

  // A home só desenha o tema quando a loja liga a opção em Thema > Preferências.
  const thema = await getPublishedTheme()

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}/${params.locale}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      {thema?.homeFromTheme ? (
        <ThemaSections
          sections={thema.content.templates.index ?? []}
          colorSchemes={thema.content.colorSchemes}
          settings={thema.content.settings}
          copy={thema.content.copy}
          collections={collections}
          region={region}
        />
      ) : (
        <>
          <Hero />
          <Benefits />
          <CategoryGrid region={region} />
          <NewArrivals region={region} />
          <SplitBanners region={region} />
          <BestSellers region={region} />
          {collections.length > 0 && (
            <ul className="flex flex-col gap-x-6">
              <FeaturedProducts collections={collections} region={region} />
            </ul>
          )}
          <BrandStory region={region} />
          <Testimonials />
          <Faq />
          <Newsletter />
        </>
      )}
    </>
  )
}
