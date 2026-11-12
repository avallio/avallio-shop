import { CheckoutEditor } from "../../../components/checkout/editor"
import { checkout1PersonalizeTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Cabeçalho" description="Logo ou nome da loja, banner de aviso e cronômetro de escassez." tabs={checkout1PersonalizeTabs}>
    <CheckoutEditor area="cabecalho" />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Cabeçalho",
}

export default Page
