import { FastCheckoutEditor } from "../../../../components/checkout-2/fast-checkout-editor"
import { PageLayout, rulesTabs } from "../../../../components/checkout-2/page-layout"

const FastCheckoutPage = () => (
  <PageLayout
    title="Regras e informações"
    description="Reconhece quem já comprou na sua loja para pular o preenchimento."
    tabs={rulesTabs}
  >
    <FastCheckoutEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Checkout rápido",
}

export default FastCheckoutPage
