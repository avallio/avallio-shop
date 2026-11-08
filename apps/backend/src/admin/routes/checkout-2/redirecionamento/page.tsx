import { defineRouteConfig } from "@medusajs/admin-sdk"
import { RedirectEditor } from "../../../components/checkout-2/redirect-editor"
import { PageLayout } from "../../../components/checkout-2/page-layout"

const RedirectPage = () => (
  <PageLayout
    title="Redirecionamento"
    description="Leve o cliente a uma página sua depois da compra. Em branco, vale a página de obrigado padrão."
  >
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

export default RedirectPage
