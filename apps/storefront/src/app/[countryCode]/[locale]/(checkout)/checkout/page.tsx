import { retrieveCart } from "@lib/data/cart"
import { getCheckoutSettings, getCheckoutExtras } from "@lib/data/checkout-settings"
import { retrieveCustomer } from "@lib/data/customer"
import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import Testimonies from "@modules/checkout/components/testimonies"
import { LegalFooter } from "@modules/checkout/templates/checkout-shell"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Checkout",
}

export default async function Checkout() {
  const cart = await retrieveCart()

  if (!cart) {
    return notFound()
  }

  const [customer, shippingMethods, paymentMethods, settings, extras] = await Promise.all([
    // O checkout só usa nome, e-mail e telefone; baixar o histórico de pedidos aqui atrasa a página.
    retrieveCustomer("first_name,last_name,email,phone"),
    listCartShippingMethods(cart.id),
    listCartPaymentMethods(cart.region?.id ?? ""),
    getCheckoutSettings(),
    getCheckoutExtras(),
  ])

  return (
    <>
    <div className="mx-auto grid w-full max-w-[1100px] grid-cols-1 small:grid-cols-2 small:px-6">
      {/* Resumo no celular: faixa recolhível acima do formulário. */}
      <div className="bg-[var(--checkout-summary-bg)] small:hidden">
        <CheckoutSummary cart={cart} variant="mobile" settings={settings} />
      </div>

      <main className="w-full px-4 pb-12 pt-6 small:justify-self-end small:max-w-[580px] small:px-0 small:pb-20 small:pr-10 small:pt-12 xlarge:pr-14">
        <PaymentWrapper cart={cart}>
          <CheckoutForm
            cart={cart}
            customer={customer}
            shippingMethods={shippingMethods ?? []}
            paymentMethods={paymentMethods ?? []}
            settings={settings}
            extras={extras}
          />
        </PaymentWrapper>
      </main>

      <aside className="hidden w-full pt-12 small:block small:pl-10 xlarge:pl-14">
        <div className="sticky top-8 small:ml-auto small:max-w-[480px]">
          <CheckoutSummary cart={cart} variant="desktop" settings={settings} />
          <Testimonies proofs={extras.proofs} cart={cart} className="mt-8" />
        </div>
      </aside>
    </div>
    <LegalFooter legal={extras.legal} settings={settings} />
    </>
  )
}
