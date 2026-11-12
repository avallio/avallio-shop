import { defineRouteConfig } from "@medusajs/admin-sdk"
import { LegalEditor } from "../../../components/shared/legal-editor"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Dados da loja" description="Informações usadas nos itens do rodapé do checkout.">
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

export default Page
