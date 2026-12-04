import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ShoppingCart } from "@medusajs/icons"
import { CartEditor } from "../../components/shared/cart-editor"
import { PageLayout } from "../../components/shared/page-layout"

const cartTabs = [
  { to: "/carrinho/aparencia", label: "Aparência" },
  { to: "/carrinho", label: "Configurações" },
]

const Page = () => (
  <PageLayout title="Carrinho" description="Ajuste como o carrinho mostra o frete e quantos itens cabem em um pedido." tabs={cartTabs}>
    <CartEditor />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Carrinho",
  icon: ShoppingCart,
  rank: 3,
})

export const handle = {
  breadcrumb: () => "Carrinho",
}

export default Page
