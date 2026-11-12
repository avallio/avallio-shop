import { defineRouteConfig } from "@medusajs/admin-sdk"
import { RedirectEditor } from "../../../components/shared/redirect-editor"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Redirecionamento" description="Leve o cliente a uma página sua depois da compra. Em branco, vale a página de obrigado padrão.">
    <RedirectEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Redirecionamento",
  rank: 5,
})

export const handle = {
  breadcrumb: () => "Redirecionamento",
}

export default Page
