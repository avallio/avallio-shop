import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ScriptsEditor } from "../../../components/shared/scripts-editor"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Scripts e meta tags" description="Adicione códigos de serviços de terceiros, como análise de comportamento ou medição de anúncios.">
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

export default Page
