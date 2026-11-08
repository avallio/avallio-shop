import { defineRouteConfig } from "@medusajs/admin-sdk"
import { PaymentsConfig } from "../../../components/checkout-2/payments-config"
import { PageLayout, paymentTabs } from "../../../components/checkout-2/page-layout"

const PaymentsPage = () => (
  <PageLayout
    title="Formas de pagamento"
    description="Defina as afiliações e qual delas processa cada meio de pagamento."
    tabs={paymentTabs}
  >
    <PaymentsConfig />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Formas de pagamento",
  rank: 3,
})

export const handle = {
  breadcrumb: () => "Formas de pagamento",
}

export default PaymentsPage
