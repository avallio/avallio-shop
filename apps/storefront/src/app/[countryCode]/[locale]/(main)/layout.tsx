import { setRequestLocale } from "@lib/i18n/server"
import { Metadata } from "next"

import { listCartOptions, retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getCartSettings } from "@lib/data/checkout-settings"
import { getActiveTheme } from "@lib/data/thema"
import { getBaseURL } from "@lib/util/env"
import { StoreCartShippingOption } from "@medusajs/types"
import { CartUiProvider } from "@modules/cart/components/cart-drawer"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"
import FreeShippingPriceNudge from "@modules/shipping/components/free-shipping-price-nudge"
import ThemaStyle from "@modules/thema/components/thema-style"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: "Avallio Shop",
    template: "%s | Avallio Shop",
  },
  description: "Avallio Shop - Loja Virtual",
}

export default async function PageLayout(props: {
  children: React.ReactNode
  params: Promise<{ locale: string; countryCode: string }>
}) {
  const { locale } = await props.params
  setRequestLocale(locale)
  const customer = await retrieveCustomer()
  const cart = await retrieveCart()
  const theme = await getActiveTheme()
  const cartSettings = await getCartSettings()
  let shippingOptions: StoreCartShippingOption[] = []

  if (cart) {
    const { shipping_options } = await listCartOptions()

    shippingOptions = shipping_options
  }

  const pageBody = (
    <>
      <Nav />
      {customer && cart && (
        <CartMismatchBanner customer={customer} cart={cart} />
      )}

      {cart && (
        <FreeShippingPriceNudge
          variant="popup"
          cart={cart}
          shippingOptions={shippingOptions}
        />
      )}
      {props.children}
      <Footer />
    </>
  )

  return (
    <CartUiProvider
      mode={cartSettings.cartMode}
      freeShippingFrom={cartSettings.freeShippingFrom}
      maxItemsPerOrder={cartSettings.maxItemsPerOrder}
      colors={cartSettings.drawerColors}
      buttonText={cartSettings.buttonText}
    >
      {theme && (
        <ThemaStyle
          settings={theme.settings}
          colorSchemes={theme.colorSchemes}
        />
      )}
      {pageBody}
    </CartUiProvider>
  )
}
