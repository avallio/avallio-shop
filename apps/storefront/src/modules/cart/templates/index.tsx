import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import { HttpTypes } from "@medusajs/types"
import type { CartSettings } from "@lib/data/checkout-settings"

const CartTemplate = ({
  cart,
  cartSettings,
  preview,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  cartSettings?: CartSettings
  preview?: boolean
}) => {
  return (
    <div className="py-12 bg-white">
      <div className="content-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 small:grid-cols-[1fr_360px] gap-x-10 large:gap-x-40">
            <div className="flex flex-col bg-white py-6 gap-y-6">
              <ItemsTemplate cart={cart} maxItemsPerOrder={cartSettings?.maxItemsPerOrder} preview={preview} />
            </div>
            <div className="relative">
              <div className="flex flex-col gap-y-8 sticky top-12">
                {cart && cart.region && (
                  <>
                    <div className="bg-white py-6">
                      <Summary
                        cart={cart}
                        showShippingCalc={cartSettings?.showShippingCalcInCart}
                        preview={preview}
                        buttonText={cartSettings?.buttonText}
                        buttonColors={cartSettings?.drawerColors}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <EmptyCartMessage />
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate
