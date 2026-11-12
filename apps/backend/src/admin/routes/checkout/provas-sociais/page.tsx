import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ProofsEditor } from "../../../components/checkout/proofs-editor"
import { PageLayout } from "../../../components/shared/page-layout"

const ProvasSociaisPage = () => (
  <PageLayout
    title="Provas sociais"
    description="Depoimentos com foto, estrelas e texto que aparecem no checkout. Escolha em quais produtos cada prova aparece."
  >
    <ProofsEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Provas sociais",
  rank: 2,
})

export const handle = {
  breadcrumb: () => "Provas sociais",
}

export default ProvasSociaisPage
