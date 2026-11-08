import { setRequestLocale } from "@lib/i18n/server"
import { retrieveCustomer } from "@lib/data/customer"
// TODO: Re-add Toaster component when needed
import AccountLayout from "@modules/account/templates/account-layout"

export default async function AccountPageLayout({
  dashboard,
  login, params,
}: {
  params: Promise<{ locale: string }>
  dashboard?: React.ReactNode
  login?: React.ReactNode
}) {
  setRequestLocale((await params).locale)
  const customer = await retrieveCustomer().catch(() => null)

  return (
    <AccountLayout customer={customer}>
      {customer ? dashboard : login}
      {/* TODO: Re-add Toaster component when needed */}
    </AccountLayout>
  )
}
