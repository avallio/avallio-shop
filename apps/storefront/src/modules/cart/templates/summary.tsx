"use client"

import { useT } from "@lib/i18n/client"
import { Button, Heading } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ShippingCalc from "@modules/cart/components/shipping-calc"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
  showShippingCalc?: boolean
  preview?: boolean
  // Texto e cores do botão de finalizar, os mesmos da sacola.
  buttonText?: string
  buttonColors?: { buttonBg: string; buttonText: string }
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart, showShippingCalc, preview, buttonText, buttonColors }: SummaryProps) => {
  const t = useT()
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-y-4">
      <Heading level="h2" className="text-[2rem] leading-[2.75rem]">
        {t("Summary")}
      </Heading>
      {!preview && <DiscountCode cart={cart} />}
      {showShippingCalc && (
        <>
          <ShippingCalc cart={cart} preview={preview} />
          <Divider />
        </>
      )}
      <Divider />
      <CartTotals totals={cart} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
      >
        <Button
          className="w-full h-10"
          style={buttonColors ? { background: buttonColors.buttonBg, color: buttonColors.buttonText } : undefined}
        >
          {buttonText ?? t("Go to checkout")}
        </Button>
      </LocalizedClientLink>
    </div>
  )
}

export default Summary
