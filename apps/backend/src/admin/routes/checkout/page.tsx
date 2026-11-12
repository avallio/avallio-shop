import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ShoppingBag } from "@medusajs/icons"
import { Navigate } from "react-router-dom"

/** O clique em Checkout abre direto a primeira aba, */
const CheckoutPage = () => <Navigate to="/checkout/cabecalho" replace />

export const config = defineRouteConfig({
  label: "Checkout",
  icon: ShoppingBag,
})

export default CheckoutPage
