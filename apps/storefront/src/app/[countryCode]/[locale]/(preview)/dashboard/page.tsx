import { setRequestLocale } from "@lib/i18n/server"
import { EcommerceDashboard } from "@modules/dashboard/components/ecommerce-dashboard"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
}

export default async function DashboardPage(props: {
  params: Promise<{ locale: string; countryCode: string }>
}) {
  const params = await props.params
  setRequestLocale(params.locale)

  return <EcommerceDashboard />
}
