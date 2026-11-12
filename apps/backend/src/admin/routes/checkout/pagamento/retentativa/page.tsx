import { GatewayRetry } from "../../../../components/shared/gateway-retry"
import { PageLayout } from "../../../../components/shared/page-layout"
import { checkout1PaymentTabs } from "../../../../components/checkout/tabs"

const Page = () => (
  <PageLayout title="Formas de pagamento" description="Se a afiliação principal recusar um cartão, o sistema tenta as outras." tabs={checkout1PaymentTabs}>
    <GatewayRetry />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Retentativa",
}

export default Page
