import { defineRouteConfig } from "@medusajs/admin-sdk"
import { DirectCheckoutEditor } from "../../../components/shared/direct-checkout-editor"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Compra direta" description="Escolha se o botão de comprar leva o cliente direto ao checkout.">
    <DirectCheckoutEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Compra direta",
  rank: 8,
})

export const handle = {
  breadcrumb: () => "Compra direta",
}

export default Page
