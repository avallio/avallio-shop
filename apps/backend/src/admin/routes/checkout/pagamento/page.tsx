import { defineRouteConfig } from "@medusajs/admin-sdk"
import { PaymentsConfig } from "../../../components/shared/payments-config"
import { checkout1PaymentTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Pagamento" description="Defina as afiliações e qual delas processa cada meio de pagamento." tabs={checkout1PaymentTabs}>
    <PaymentsConfig />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Pagamento",
  rank: 3,
})

export const handle = {
  breadcrumb: () => "Pagamento",
}

export default Page
