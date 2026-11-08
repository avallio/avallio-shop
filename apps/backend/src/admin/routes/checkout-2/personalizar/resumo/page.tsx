import { SummaryEditor } from "../../../../components/checkout-2/summary-editor"
import { PageLayout, personalizeTabs } from "../../../../components/checkout-2/page-layout"

const SummaryPage = () => (
  <PageLayout
    title="Personalizar checkout"
    description="Personalize o que o cliente vê na página de compra."
    tabs={personalizeTabs}
  >
    <SummaryEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Resumo",
}

export default SummaryPage
