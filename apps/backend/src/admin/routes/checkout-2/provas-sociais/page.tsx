import { defineRouteConfig } from "@medusajs/admin-sdk"
import { TestimonialsManager } from "../../../components/checkout-2/testimonials-manager"
import { PageLayout } from "../../../components/checkout-2/page-layout"

const TestimonialsPage = () => (
  <PageLayout
    title="Provas sociais"
    description="Crie mensagens de confiança que ajudam o cliente a concluir a compra."
  >
    <TestimonialsManager />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Provas sociais",
  rank: 2,
})

export const handle = {
  breadcrumb: () => "Provas sociais",
}

export default TestimonialsPage
