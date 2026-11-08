import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ScriptsEditor } from "../../../components/checkout-2/scripts-editor"
import { PageLayout } from "../../../components/checkout-2/page-layout"

const ScriptsPage = () => (
  <PageLayout
    title="Scripts e meta tags"
    description="Adicione códigos de serviços de terceiros, como análise de comportamento ou medição de anúncios."
  >
    <ScriptsEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Scripts e meta tags",
  rank: 6,
})

export const handle = {
  breadcrumb: () => "Scripts e meta tags",
}

export default ScriptsPage
