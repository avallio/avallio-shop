import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ShoppingCart } from "@medusajs/icons"
import { Navigate } from "react-router-dom"

/** O clique em Checkout 2.0 abre direto a edição de cabeçalho e timer. */
const Checkout2Page = () => <Navigate to="/checkout-2/personalizar" replace />

export const config = defineRouteConfig({
  label: "Checkout 2.0",
  icon: ShoppingCart,
})

export default Checkout2Page
