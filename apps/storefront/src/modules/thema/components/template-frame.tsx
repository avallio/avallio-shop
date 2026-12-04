import type { ReactNode } from "react"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { getActiveTheme } from "@lib/data/thema"
import ThemaSections from "./sections"

type Props = {
  /** Modelo do tema desta página, por exemplo "product" ou "cart". */
  templateKey: string
  countryCode: string
  /** Conteúdo nativo da página, que entra no lugar do "Conteúdo principal" do modelo. */
  children: ReactNode
}

/** Desenha o modelo do tema em volta da página: seções antes e depois do conteúdo principal. Sem tema ativo, mostra só a página. */
export default async function ThemaTemplateFrame({ templateKey, countryCode, children }: Props) {
  const theme = await getActiveTheme()
  const sections = theme?.templates[templateKey] ?? []
  const main = sections.findIndex((section) => section.type === "main-content")
  if (!theme || main === -1) {
    return <>{children}</>
  }

  const region = await getRegion(countryCode)
  if (!region) {
    return <>{children}</>
  }
  const { collections } = await listCollections({ fields: "id, handle, title" })

  const props = {
    colorSchemes: theme.colorSchemes,
    settings: theme.settings,
    copy: theme.copy,
    collections,
    region,
  }

  return (
    <>
      <ThemaSections sections={sections.slice(0, main)} {...props} />
      {children}
      <ThemaSections sections={sections.slice(main + 1)} {...props} />
    </>
  )
}
