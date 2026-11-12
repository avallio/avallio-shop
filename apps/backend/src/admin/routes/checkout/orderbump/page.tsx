import { CheckoutEditor } from "../../../components/checkout/editor"
import { checkout1PersonalizeTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Order bump" description="Oferta marcada pelo cliente antes de finalizar a compra." tabs={checkout1PersonalizeTabs}>
    <CheckoutEditor area="orderbump" />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Order bump",
}

export default Page
