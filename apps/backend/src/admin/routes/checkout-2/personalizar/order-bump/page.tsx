import { OrderBumpEditor } from "../../../../components/checkout-2/order-bump-editor"
import { PageLayout, personalizeTabs } from "../../../../components/checkout-2/page-layout"

const OrderBumpPage = () => (
  <PageLayout
    title="Personalizar checkout"
    description="Personalize o que o cliente vê na página de compra."
    tabs={personalizeTabs}
  >
    <OrderBumpEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Order bump",
}

export default OrderBumpPage
