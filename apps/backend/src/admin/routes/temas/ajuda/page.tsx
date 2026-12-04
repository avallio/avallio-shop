import { Help } from "../../../components/thema/help"
import { PageLayout, themaTabs } from "../../../components/thema/page-layout"

const HelpPage = () => (
  <PageLayout
    title="Temas"
    description="Como usar o editor de temas, com os atalhos do teclado."
    tabs={themaTabs}
  >
    <Help />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Ajuda",
}

export default HelpPage
