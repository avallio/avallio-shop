import { defineRouteConfig } from "@medusajs/admin-sdk"
import { PaymentsConfig } from "../../../components/checkout-2/payments-config"
import { PageLayout, paymentTabs } from "../../../components/checkout-2/page-layout"

const PaymentsPage = () => (
  <PageLayout
    title="Pagamento"
    description="Defina as afiliações e qual delas processa cada meio de pagamento."
    tabs={paymentTabs}
  >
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

export default PaymentsPage
