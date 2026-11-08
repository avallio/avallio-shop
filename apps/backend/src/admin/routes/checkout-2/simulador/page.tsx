import { defineRouteConfig } from "@medusajs/admin-sdk"
import { CheckoutSimulator } from "../../../components/checkout-2/checkout-simulator"
import { PageLayout } from "../../../components/checkout-2/page-layout"

const SimulatorPage = () => (
  <PageLayout
    title="Simulador"
    description="Teste o checkout com tudo que foi configurado. Use o cupom TESTE10. Nenhum pedido é criado."
  >
    <CheckoutSimulator />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Simulador",
  rank: 9,
})

export const handle = {
  breadcrumb: () => "Simulador",
}

export default SimulatorPage
