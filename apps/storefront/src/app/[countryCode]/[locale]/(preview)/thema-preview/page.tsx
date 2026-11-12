import { setRequestLocale } from "@lib/i18n/server"
import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { getPreviewTheme } from "@lib/data/thema"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import PreviewBridge from "@modules/thema/components/preview-bridge"
import ThemaSections from "@modules/thema/components/sections"
import ThemaStyle from "@modules/thema/components/thema-style"

// Rascunho do editor: sempre fresco, nunca em cache, fora do índice de busca.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Pré-visualização do tema",
  robots: { index: false, follow: false },
}

/**
 * A loja de verdade desenhando o rascunho que o editor de temas do painel está mostrando.
 * Abre dentro do editor (iframe). Fora dele funciona igual, só sem a seleção de seções.
 */
export default async function ThemaPreviewPage(props: {
  params: Promise<{ locale: string; countryCode: string }>
  searchParams: Promise<{ token?: string; template?: string; origin?: string }>
}) {
  const params = await props.params
  setRequestLocale(params.locale)
  const { token = "", template = "index", origin = "" } = await props.searchParams

  const [theme, region, { collections }] = await Promise.all([
    getPreviewTheme(token),
    getRegion(params.countryCode),
    listCollections({ fields: "id, handle, title" }),
  ])
  if (!theme || !region) {
    notFound()
  }

  return (
    <>
      <ThemaStyle settings={theme.settings} colorSchemes={theme.colorSchemes} />
      {/^https?:\/\/[^/]+$/.test(origin) ? <PreviewBridge origin={origin} /> : null}
      <Nav theme={theme} />
      <ThemaSections
        sections={theme.templates[template] ?? []}
        colorSchemes={theme.colorSchemes}
        settings={theme.settings}
        copy={theme.copy}
        collections={collections ?? []}
        region={region}
      />
      <Footer theme={theme} />
    </>
  )
}
