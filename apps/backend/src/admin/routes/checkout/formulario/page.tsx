import { CheckoutEditor } from "../../../components/checkout/editor"
import { checkout1PersonalizeTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Formulário e Botões" description="Títulos das seções e campos de identificação, entrega e pagamento." tabs={checkout1PersonalizeTabs}>
    <CheckoutEditor area="formulario" />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Formulário e Botões",
}

export default Page
