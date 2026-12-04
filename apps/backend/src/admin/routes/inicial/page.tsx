import { defineRouteConfig } from "@medusajs/admin-sdk"
import { House } from "@medusajs/icons"
import { EcommerceDashboard } from "../../components/dashboard/ecommerce-dashboard"

const InicialPage = () => <EcommerceDashboard />

export const config = defineRouteConfig({
  label: "Inicial",
  icon: House,
  rank: 0,
})

export default InicialPage
