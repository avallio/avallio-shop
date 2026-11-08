import { PageLayout, themaTabs } from "../../../components/thema/page-layout"
import { ThemesView } from "../../../components/thema/themes-view"

const ThemesPage = () => (
  <PageLayout
    title="Thema"
    description="Gerencie os temas da loja: o que está no ar, os rascunhos e o catálogo."
    tabs={themaTabs}
  >
    <ThemesView />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Temas",
}

export default ThemesPage
