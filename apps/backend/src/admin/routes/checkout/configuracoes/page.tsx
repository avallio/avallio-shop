import { CheckoutEditor } from "../../../components/checkout/editor"
import { checkout1PersonalizeTabs as checkoutPersonalizeTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Configurações" description="Opções avançadas do checkout, como CSS personalizado." tabs={checkoutPersonalizeTabs}>
    <CheckoutEditor area="configuracoes" />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Configurações",
}

export default Page
