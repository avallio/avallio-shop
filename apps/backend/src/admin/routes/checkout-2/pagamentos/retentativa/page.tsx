import { GatewayRetry } from "../../../../components/checkout-2/gateway-retry"
import { PageLayout, paymentTabs } from "../../../../components/checkout-2/page-layout"

const GatewayRetryPage = () => (
  <PageLayout
    title="Formas de pagamento"
    description="Se a afiliação principal recusar um cartão, o sistema tenta as outras."
    tabs={paymentTabs}
  >
    <GatewayRetry />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Retentativa",
}

export default GatewayRetryPage
