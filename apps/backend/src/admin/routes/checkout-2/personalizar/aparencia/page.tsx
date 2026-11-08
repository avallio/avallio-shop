import { AppearanceEditor } from "../../../../components/checkout-2/appearance-editor"
import { PageLayout, personalizeTabs } from "../../../../components/checkout-2/page-layout"

const AppearancePage = () => (
  <PageLayout
    title="Personalizar checkout"
    description="Personalize o que o cliente vê na página de compra."
    tabs={personalizeTabs}
  >
    <AppearanceEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Aparência e cores",
}

export default AppearancePage
