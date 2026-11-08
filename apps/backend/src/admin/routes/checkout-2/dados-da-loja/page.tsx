import { defineRouteConfig } from "@medusajs/admin-sdk"
import { LegalEditor } from "../../../components/checkout-2/legal-editor"
import { PageLayout } from "../../../components/checkout-2/page-layout"

const LegalPage = () => (
  <PageLayout
    title="Dados da loja"
    description="Informações usadas nos itens do rodapé do checkout."
  >
    <LegalEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Dados da loja",
  rank: 7,
})

export const handle = {
  breadcrumb: () => "Dados da loja",
}

export default LegalPage
