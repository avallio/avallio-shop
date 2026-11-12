import { defineRouteConfig } from "@medusajs/admin-sdk"
import { RulesEditor } from "../../../components/shared/rules-editor"
import { checkout1RulesTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Regras" description="Ajuste como o checkout se comporta na compra, no frete e no pagamento." tabs={checkout1RulesTabs}>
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

export default Page
