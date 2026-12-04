import { CartAppearanceEditor } from "../../../components/shared/cart-appearance-editor"
import { PageLayout } from "../../../components/shared/page-layout"

const cartTabs = [
  { to: "/carrinho/aparencia", label: "Aparência" },
  { to: "/carrinho", label: "Configurações" },
]

const Page = () => (
  <PageLayout title="Aparência" description="Escolha as cores da sacola lateral do carrinho." tabs={cartTabs}>
    <CartAppearanceEditor />
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Aparência",
}

export default Page
