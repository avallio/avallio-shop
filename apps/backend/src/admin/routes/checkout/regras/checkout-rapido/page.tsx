import { FastCheckoutEditor } from "../../../../components/shared/fast-checkout-editor"
import { PageLayout } from "../../../../components/shared/page-layout"
import { checkout1RulesTabs } from "../../../../components/checkout/tabs"

const Page = () => (
  <PageLayout title="Regras e informações" description="Reconhece quem já comprou na sua loja para pular o preenchimento." tabs={checkout1RulesTabs}>
    <FastCheckoutEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Checkout rápido",
}

export default Page
