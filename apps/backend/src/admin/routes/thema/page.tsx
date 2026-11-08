import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Palette } from "@medusajs/icons"
import { Navigate } from "react-router-dom"

/** O clique em Thema abre direto a lista de temas. */
const ThemaPage = () => <Navigate to="/thema/temas" replace />

export const config = defineRouteConfig({
  label: "Thema",
  icon: Palette,
})

export default ThemaPage
