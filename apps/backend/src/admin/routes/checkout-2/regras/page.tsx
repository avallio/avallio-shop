import { defineRouteConfig } from "@medusajs/admin-sdk"
import { RulesEditor } from "../../../components/checkout-2/rules-editor"
import { PageLayout, rulesTabs } from "../../../components/checkout-2/page-layout"

const RulesPage = () => (
  <PageLayout
    title="Regras"
    description="Ajuste como o checkout se comporta na compra, no frete e no pagamento."
    tabs={rulesTabs}
  >
    <RulesEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Regras",
  rank: 4,
})

export const handle = {
  breadcrumb: () => "Regras",
}

export default RulesPage
