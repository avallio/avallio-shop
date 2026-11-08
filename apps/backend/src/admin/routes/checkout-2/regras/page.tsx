import { defineRouteConfig } from "@medusajs/admin-sdk"
import { RulesEditor } from "../../../components/checkout-2/rules-editor"
import { PageLayout, rulesTabs } from "../../../components/checkout-2/page-layout"

const RulesPage = () => (
  <PageLayout
    title="Regras e informações"
    description="Ajuste como o checkout se comporta na compra, no frete e no pagamento."
    tabs={rulesTabs}
  >
    <RulesEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Regras e informações",
  rank: 4,
})

export const handle = {
  breadcrumb: () => "Regras e informações",
}

export default RulesPage
