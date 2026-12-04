"use client"

import { useT } from "@lib/i18n/client"
import { listCartOptions, updateCart } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Button, Input, Text } from "@modules/common/components/ui"
import { useState } from "react"

type ShippingCalcProps = {
  cart: HttpTypes.StoreCart
  // Na prévia do painel não grava o endereço do carrinho de verdade.
  preview?: boolean
}

/** Calcula as opções de entrega pelo CEP. Grava o CEP no endereço de entrega do carrinho, como o checkout faz. */
const ShippingCalc = ({ cart, preview }: ShippingCalcProps) => {
  const t = useT()
  const [postalCode, setPostalCode] = useState("")
  const [options, setOptions] = useState<HttpTypes.StoreCartShippingOption[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const digits = postalCode.replace(/\D/g, "")

  const calculate = async () => {
    setError(null)
    setLoading(true)
    try {
      const country = cart.shipping_address?.country_code ?? cart.region?.countries?.[0]?.iso_2
      await updateCart({ shipping_address: { postal_code: digits, country_code: country } })
      const { shipping_options } = await listCartOptions()
      setOptions(shipping_options)
      notifyCartUpdated()
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Could not calculate shipping."))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-3">
      <Text className="txt-medium-plus text-ui-fg-base">{t("Calculate shipping")}</Text>
      <div className="flex gap-x-2">
        <Input
          placeholder="00000-000"
          value={postalCode}
          onChange={(e) => setPostalCode(e.target.value)}
          disabled={preview || loading}
          data-testid="shipping-postal-code"
        />
        <Button
          variant="secondary"
          className="h-10"
          onClick={calculate}
          disabled={preview || digits.length !== 8 || loading}
        >
          {loading ? t("Calculating...") : t("Calculate")}
        </Button>
      </div>
      {error && <Text className="text-ui-fg-error txt-small">{error}</Text>}
      {options && (
        <ul className="flex flex-col gap-y-2">
          {options.length === 0 && <Text className="txt-small text-ui-fg-subtle">{t("No delivery available for this postal code.")}</Text>}
          {options.map((option) => (
            <li key={option.id} className="flex justify-between txt-small">
              <span>{option.name}</span>
              <span>
                {convertToLocale({
                  amount: option.calculated_price?.calculated_amount ?? 0,
                  currency_code: cart.currency_code,
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ShippingCalc
