import { defineRouteConfig } from "@medusajs/admin-sdk"
import { HeaderEditor } from "../../../components/checkout-2/header-editor"
import { PageLayout, personalizeTabs } from "../../../components/checkout-2/page-layout"

const HeaderPage = () => (
  <PageLayout
    title="Personalizar checkout"
    description="Personalize o que o cliente vê na página de compra."
    tabs={personalizeTabs}
  >
    <HeaderEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Personalizar",
  rank: 1,
})

export const handle = {
  breadcrumb: () => "Personalizar",
}

export default HeaderPage
