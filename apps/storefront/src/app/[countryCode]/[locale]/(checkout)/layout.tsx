import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import { getStoreCheckoutSettings } from "@lib/data/checkout-settings"

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const checkoutSettings = await getStoreCheckoutSettings()
  const appearance = checkoutSettings?.appearance
  const customCss = appearance?.customCss?.trim()

  const radiusMap: Record<string, string> = {
    rect: "0px",
    rounded: "8px",
    pill: "999px",
  }

  const cssVariables: Record<string, string> = {}
  if (appearance) {
    if (appearance.primaryBg) cssVariables["--btn1-bg"] = appearance.primaryBg
    if (appearance.primaryText) cssVariables["--btn1-text"] = appearance.primaryText
    if (appearance.secondaryBg) cssVariables["--btn2-bg"] = appearance.secondaryBg
    if (appearance.secondaryText) cssVariables["--btn2-text"] = appearance.secondaryText
    if (appearance.titleColor) cssVariables["--title-color"] = appearance.titleColor
    if (appearance.buttonShape) {
      cssVariables["--default-radius"] = radiusMap[appearance.buttonShape] || "8px"
    }
  }

  return (
    <div
      id="checkout-page"
      className="w-full bg-white relative small:min-h-screen checkout-page holder-cols-checkout"
      style={cssVariables as React.CSSProperties}
    >
      {customCss && (
        <style
          id="checkout-custom-css"
          dangerouslySetInnerHTML={{ __html: customCss }}
        />
      )}

      <div className="h-16 bg-white border-b checkout-header">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="text-small-semi text-ui-fg-base flex items-center gap-x-2 uppercase flex-1 basis-0"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span className="mt-px hidden small:block txt-compact-plus text-ui-fg-subtle hover:text-ui-fg-base ">
              Voltar ao carrinho
            </span>
            <span className="mt-px block small:hidden txt-compact-plus text-ui-fg-subtle hover:text-ui-fg-base">
              Voltar
            </span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="txt-compact-xlarge-plus text-ui-fg-subtle hover:text-ui-fg-base uppercase"
            data-testid="store-link"
          >
            Avallio Shop
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>
      </div>

      <div
        id="checkout-container"
        className="relative checkout-container"
        data-testid="checkout-container"
      >
        {children}
      </div>
    </div>
  )
}
