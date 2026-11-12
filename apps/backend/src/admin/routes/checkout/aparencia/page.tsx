import { CheckoutEditor } from "../../../components/checkout/editor"
import { checkout1PersonalizeTabs } from "../../../components/checkout/tabs"
import { PageLayout } from "../../../components/shared/page-layout"

const Page = () => (
  <PageLayout title="Aparência" description="Cores, formato dos botões, tipografia e CSS personalizado." tabs={checkout1PersonalizeTabs}>
    <CheckoutEditor area="aparencia" />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Aparência",
}

export default Page
