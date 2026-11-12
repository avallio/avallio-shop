import { CheckoutEditor } from "../../../components/checkout/editor"
import { checkout1PersonalizeTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Rodapé" description="Cores, formas de pagamento, selo de segurança e contato de atendimento." tabs={checkout1PersonalizeTabs}>
    <CheckoutEditor area="rodape" />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Rodapé",
}

export default Page
