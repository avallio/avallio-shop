import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Palette } from "@medusajs/icons"
import { PageLayout, themaTabs } from "../../components/thema/page-layout"
import { ThemesView } from "../../components/thema/themes-view"

const ThemesPage = () => (
  <PageLayout
    title="Temas"
    description="Gerencie os temas da loja: o que está no ar, os rascunhos e o catálogo."
    tabs={themaTabs}
  >
    <ThemesView />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Temas",
  icon: Palette,
  rank: 1,
})

export const handle = {
  breadcrumb: () => "Temas",
}

export default ThemesPage
