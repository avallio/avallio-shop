import { FooterEditor } from "../../../../components/checkout-2/footer-editor"
import { PageLayout, personalizeTabs } from "../../../../components/checkout-2/page-layout"

const FooterPage = () => (
  <PageLayout
    title="Personalizar checkout"
    description="Personalize o que o cliente vê na página de compra."
    tabs={personalizeTabs}
  >
    <FooterEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Rodapé",
}

export default FooterPage
