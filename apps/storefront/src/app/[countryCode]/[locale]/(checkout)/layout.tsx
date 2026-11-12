import { getCheckoutSettings, getStoreName } from "@lib/data/checkout-settings"
import CheckoutShell from "@modules/checkout/templates/checkout-shell"

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Tudo que o painel "Thema > Checkout" controla; os padrões são as cores do tema Allure.
  const [saved, storeName] = await Promise.all([getCheckoutSettings(), getStoreName()])
  const settings = { ...saved, storeName: saved.storeName.trim() || storeName }

  return <CheckoutShell settings={settings}>{children}</CheckoutShell>
}
