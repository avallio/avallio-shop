"use client"

import { useT } from "@lib/i18n/client"
import { getPaymentInfo, isAdyen, isManual, isMercadoPago, isStripeLike } from "@lib/constants"
import {
  initiatePaymentSession,
  setShippingMethod,
  updateCart,
} from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import { convertToLocale } from "@lib/util/money"
import { CreditCard, PencilSquare, Trash } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import type { CheckoutSettings } from "@lib/data/checkout-settings"
import { CHECKOUT_EXTRAS_DEFAULTS, type CheckoutExtras } from "@lib/data/checkout-settings"
import AddressFields, {
  AddressForm,
  addressFromCart,
  addressToCart,
  emptyAddress,
  isAddressComplete,
  isValidCpf,
  maskCpf,
  maskPhone,
} from "@modules/checkout/components/address-fields"
import ErrorMessage from "@modules/checkout/components/error-message"
import { Field, FieldGroup, FieldRow, SelectField } from "@modules/checkout/components/field"
import Testimonies from "@modules/checkout/components/testimonies"
import OrderBump from "@modules/checkout/components/order-bump"
import OptionCard from "@modules/checkout/components/option-card"
import PaymentButton from "@modules/checkout/components/payment-button"
import PaymentTest from "@modules/checkout/components/payment-test"
import { StripeContext } from "@modules/checkout/components/payment-wrapper/stripe-wrapper"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import { PaymentElement } from "@stripe/react-stripe-js"
import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react"

type Props = {
  cart: HttpTypes.StoreCart
  customer: HttpTypes.StoreCustomer | null
  shippingMethods: HttpTypes.StoreCartShippingOption[]
  paymentMethods: { id: string }[]
  settings: CheckoutSettings
  extras?: CheckoutExtras
  /** Prévia do painel: nada é salvo nem enviado; as escolhas ficam só na tela. */
  preview?: boolean
  /** Prévia do Order bump: mostra só a forma de pagamento. */
  onlyPayment?: boolean
}

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const Section = ({
  title,
  step,
  showStep,
  subtitle,
  action,
  children,
}: {
  title: string
  step: number
  showStep?: boolean
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
}) => (
  <section className="flex flex-col gap-4">
    <div className="flex items-baseline justify-between">
      <div>
        <h2 className="text-[20px] font-semibold text-[var(--title-color)]">{title}</h2>
        {subtitle && <p className="text-[13px] text-[#707070]">{subtitle}</p>}
      </div>
      <span className="flex items-baseline gap-4 text-[13px] text-[#9a9a9a]">
        {action}
        {showStep !== false && `${step} de 3`}
      </span>
    </div>
    {children}
  </section>
)


/** Como cada provedor aparece: cartão (Stripe, Adyen, Medusa Payments), Pix, boleto ou outro. */
const paymentKind = (id: string): "card" | "pix" | "boleto" | "other" => {
  const low = id.toLowerCase()
  if (low.includes("pix")) return "pix"
  if (low.includes("boleto")) return "boleto"
  if (isStripeLike(id) || isAdyen(id)) return "card"
  return "other"
}

const PixIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
    <path d="M12 3l3.5 3.5h2L21 10v4l-3.5 3.5h-2L12 21l-3.5-3.5h-2L3 14v-4l3.5-3.5h2z" strokeLinejoin="round" />
    <path d="M9 9l3 3-3 3M15 9l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CardIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
    <rect x="2" y="5" width="20" height="14" rx="2.5" />
    <path d="M2 10h20M6 15h4" strokeLinecap="round" />
  </svg>
)

const CvcIcon = () => (
  <svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="#9a9a9a" strokeWidth="1.2" aria-hidden>
    <rect x="0.5" y="0.5" width="19" height="13" rx="2" />
    <rect x="11" y="6" width="5" height="4" rx="0.5" />
  </svg>
)

const BoletoIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M3 6h2v12H3zM6 6h1v12H6zM8.5 6h2v12h-2zM12 6h1v12h-1zM14 6h2.5v12H14zM18 6h1v12h-1zM20 6h1.5v12H20z" />
  </svg>
)

/**
 * Modelo de campos de cada meio de pagamento, mostrado só na prévia do painel.
 * Não envia nada: serve para ajustar o layout antes de ligar aos gateways.
 */
const PaymentExample = ({ kind }: { kind: "card" | "pix" | "boleto" | "other" }) => {
  if (kind === "other") return null
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed border-[#bdbdbd] bg-[#fafafa] p-4" data-testid="payment-example">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#707070]">Modelo de campos (exemplo)</span>
      {kind === "card" && (
        <>
          <span className="text-[13px] font-medium text-[#111111]">Informações do cartão</span>
          <FieldGroup>
            <Field
              grouped
              label="Número do cartão"
              defaultValue="4242 4242 4242 4242"
              inputMode="numeric"
              readOnly
              icon={<CardIcon />}
            />
            <FieldRow>
              <Field grouped label="Validade (MM/AA)" defaultValue="12 / 30" readOnly />
              <Field grouped label="CVC" defaultValue="123" readOnly icon={<CvcIcon />} />
            </FieldRow>
            <SelectField grouped label="Parcelas" defaultValue="1" onChange={() => {}}>
              <option value="1">1x de R$ 2.642,18 sem juros</option>
              <option value="2">2x de R$ 1.321,09 sem juros</option>
              <option value="3">3x de R$ 880,73 sem juros</option>
            </SelectField>
          </FieldGroup>
        </>
      )}
      {kind === "pix" && (
        <>
          <div className="flex flex-col items-center gap-2 rounded-lg bg-white p-4">
            <div className="grid h-40 w-40 place-items-center rounded-md border border-[#dedede] text-[12px] text-[#707070]">QR Code Pix</div>
            <span className="text-[12px] text-[#707070]">O QR Code aparece após confirmar o pedido.</span>
          </div>
          <Field label="Pix copia e cola" defaultValue="00020126...(código de exemplo)" readOnly />
          <span className="text-[12px] text-[#707070]">Pagamento confirmado automaticamente pelo banco.</span>
        </>
      )}
      {kind === "boleto" && (
        <>
          <Field label="CPF do pagador" defaultValue="529.982.247-25" readOnly />
          <div className="rounded-md bg-white p-3 text-[12px] leading-relaxed text-[#444444]">
            O boleto é gerado após confirmar o pedido e vence em 3 dias úteis. A compensação pode levar até 2 dias úteis.
          </div>
        </>
      )}
    </div>
  )
}

const Notice = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-lg bg-[#f5f5f5] px-4 py-4 text-center text-[13px] text-[#707070]">
    {children}
  </div>
)

/** Etapa concluída no modelo de 3 etapas: resumo com o botão Alterar. */
const StepSummary = ({ title, lines, onEdit }: { title: string; lines: string[]; onEdit: () => void }) => (
  <div role="button" tabIndex={0} onClick={onEdit} onKeyDown={(e) => { if (e.key === "Enter") onEdit() }} className="checkout-field flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-[#e6e6e6] bg-white p-4 transition-colors hover:border-[#9a9a9a]">
    <div className="flex min-w-0 flex-col gap-1 text-[14px]">
      <span className="font-semibold text-[#111111]">{title}</span>
      {lines.map((line) => (
        <span key={line} className="truncate text-[#707070]">{line}</span>
      ))}
    </div>
    <button type="button" onClick={(e) => { e.stopPropagation(); onEdit() }} className="shrink-0 text-[14px] text-[var(--checkout-accent)] underline">
      Alterar
    </button>
  </div>
)

/** Navegação do modelo em 3 etapas: Voltar e Continuar entre as seções. */
const StepNav = ({
  nextLabel,
  disabled,
  onBack: _onBack,
  onNext,
}: {
  nextLabel?: string
  disabled?: boolean
  onBack?: () => void
  onNext?: () => void
}) => {
  void _onBack
  return (
    <div className="mt-2 flex flex-col gap-3">
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          disabled={disabled}
          className="checkout-btn h-[52px] w-full rounded-[var(--default-radius)] bg-[var(--btn1-bg)] text-[16px] font-semibold text-[var(--btn1-text)] disabled:opacity-50"
        >
          {nextLabel}
        </button>
      )}
    </div>
  )
}

const CheckoutForm = ({ cart, customer, shippingMethods, paymentMethods, settings: s, extras = CHECKOUT_EXTRAS_DEFAULTS, preview = false, onlyPayment = false }: Props) => {
  const t = useT()
  const metadata = (cart.metadata ?? {}) as Record<string, unknown>
  const savedAddress = cart.shipping_address

  // ---- Identificação e endereço (salvos sozinhos quando ficam completos) ----
  const [fullName, setFullName] = useState(
    [savedAddress?.first_name, savedAddress?.last_name].filter(Boolean).join(" ") ||
      [customer?.first_name, customer?.last_name].filter(Boolean).join(" ")
  )
  const [email, setEmail] = useState(cart.email ?? customer?.email ?? "")
  const [cpf, setCpf] = useState(typeof metadata.cpf === "string" ? maskCpf(metadata.cpf) : "")
  const [phone, setPhone] = useState(maskPhone(savedAddress?.phone ?? customer?.phone ?? ""))
  const [shipping, setShipping] = useState<AddressForm>(() => addressFromCart(savedAddress))
  const [addressError, setAddressError] = useState<string | null>(null)
  // Com endereço salvo o formulário fecha e vira um cartão; "editar" ou "+ Novo endereço" reabrem.
  const [editingAddress, setEditingAddress] = useState(!savedAddress?.postal_code)
  const [savingAddress, startSaving] = useTransition()
  const [addressSaved, setAddressSaved] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const stepsOn = s.checkoutModel === "steps"

  const person = useMemo(() => {
    const parts = fullName.trim().split(/\s+/).filter(Boolean)
    return { first_name: parts[0] ?? "", last_name: parts.slice(1).join(" "), phone: phone.trim() }
  }, [fullName, phone])

  const identificationReady =
    !!person.first_name && !!person.last_name && isEmail(email) && isValidCpf(cpf) && phone.replace(/\D/g, "").length >= 10

  const payload = useMemo(() => {
    const ready = identificationReady && isAddressComplete(shipping)
    if (!ready) return null
    const shippingAddress = addressToCart(shipping, person)
    return {
      email: email.trim(),
      shipping_address: shippingAddress,
      billing_address: shippingAddress,
      metadata: { ...metadata, cpf: cpf.replace(/\D/g, "") },
    } satisfies HttpTypes.StoreUpdateCart
  }, [identificationReady, email, cpf, person, shipping]) // eslint-disable-line react-hooks/exhaustive-deps

  const serialized = payload ? JSON.stringify(payload) : null
  // O que já está no carrinho não precisa ser salvo de novo ao abrir a página.
  const lastSaved = useRef<string | null>(serialized)

  useEffect(() => {
    if (preview || !serialized || serialized === lastSaved.current) return
    const timer = setTimeout(() => {
      startSaving(async () => {
        try {
          await updateCart(JSON.parse(serialized))
          lastSaved.current = serialized
          setAddressError(null)
          setEditingAddress(false)
          setAddressSaved(true)
        } catch (err) {
          setAddressError(err instanceof Error ? err.message : String(err))
        }
      })
    }, 700)
    return () => clearTimeout(timer)
  }, [preview, serialized])

  // ---- Frete ----
  const hasAddress = !!cart.shipping_address?.postal_code || addressSaved
  const [shippingId, setShippingId] = useState<string | null>(
    cart.shipping_methods?.at(-1)?.shipping_option_id ?? null
  )
  const [shippingError, setShippingError] = useState<string | null>(null)
  const [settingShipping, startShipping] = useTransition()
  const [calculated, setCalculated] = useState<Record<string, number>>({})

  useEffect(() => {
    const toCalc = shippingMethods.filter((m) => m.price_type === "calculated")
    if (preview || !toCalc.length) return
    Promise.allSettled(toCalc.map((m) => calculatePriceForShippingOption(m.id, cart.id))).then((res) => {
      const map: Record<string, number> = {}
      res.forEach((r) => {
        if (r.status === "fulfilled" && r.value?.id) map[r.value.id] = r.value.amount ?? 0
      })
      setCalculated(map)
    })
  }, [preview, shippingMethods, cart.id])

  const chooseShipping = (id: string) => {
    const previous = shippingId
    setShippingId(id)
    setShippingError(null)
    if (preview) return
    startShipping(async () => {
      try {
        await setShippingMethod({ cartId: cart.id, shippingMethodId: id })
      } catch (err) {
        setShippingId(previous)
        setShippingError(err instanceof Error ? err.message : String(err))
      }
    })
  }

  // ---- Pagamento ----
  const activeSession = cart.payment_collection?.payment_sessions?.find((s) => s.status === "pending")
  const [paymentId, setPaymentId] = useState(activeSession?.provider_id ?? "")
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [settingPayment, startPayment] = useTransition()
  const stripeReady = useContext(StripeContext)
  const hasShippingMethod = (cart.shipping_methods?.length ?? 0) > 0

  const choosePayment = (id: string) => {
    setPaymentId(id)
    setPaymentError(null)
    setPaymentComplete(false)
    if (preview || activeSession?.provider_id === id) return
    startPayment(async () => {
      try {
        await initiatePaymentSession(cart, { provider_id: id })
      } catch (err) {
        setPaymentError(err instanceof Error ? err.message : String(err))
      }
    })
  }

  // Prévia do Order bump: escolhe a primeira forma de pagamento para mostrar o painel.
  useEffect(() => {
    if ((preview || onlyPayment) && !paymentId && paymentMethods.length > 0) setPaymentId(paymentMethods[0].id)
  }, [preview, onlyPayment, paymentId, paymentMethods])

  // Com uma única forma de pagamento, ela já vem marcada assim que o frete existe.
  useEffect(() => {
    if (!paymentId && hasShippingMethod && paymentMethods.length === 1) {
      choosePayment(paymentMethods[0].id)
    }
  }, [hasShippingMethod, paymentMethods.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const canPay =
    hasAddress && hasShippingMethod && !!activeSession && (!isStripeLike(paymentId) || paymentComplete)

  const payLabel = s.showPriceOnButton
    ? `${s.payButtonLabel} ${convertToLocale({ amount: cart.total ?? 0, currency_code: cart.currency_code })}`
    : s.payButtonLabel

  return (
    <div className="flex flex-col gap-6">
      {!onlyPayment && stepsOn && step > 1 && (
        <StepSummary
          title={s.identificationTitle}
          lines={[[person.first_name, person.last_name].filter(Boolean).join(" "), email, phone].filter(Boolean)}
          onEdit={() => setStep(1)}
        />
      )}
      {!onlyPayment && (!stepsOn || step === 1) && (
      <Section
        title={s.identificationTitle} showStep={s.showStepCounter}
        step={1}
      >
        <FieldGroup>
        <Field
          grouped
          label={t("Email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          data-testid="shipping-email-input"
        />
        <Field
          grouped
          label={t("Full name")}
          name="full_name"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          data-testid="shipping-full-name-input"
        />
        {s.requireCpf && (
        <Field
          grouped
          label="CPF"
          name="cpf"
          inputMode="numeric"
          value={cpf}
          onChange={(e) => setCpf(maskCpf(e.target.value))}
          required
          data-testid="cpf-input"
        />
        )}
        {s.requireCpf && cpf.replace(/\D/g, "").length === 11 && !isValidCpf(cpf) && (
          <p className="-mt-2 text-[12px] text-[var(--checkout-accent)]">{t("Invalid CPF.")}</p>
        )}
        {s.requirePhone && (
        <Field
          grouped
          label={t("WhatsApp/Mobile")}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(maskPhone(e.target.value))}
          required
          data-testid="shipping-phone-input"
        />
        )}
        </FieldGroup>
      </Section>
      )}
        {!onlyPayment && stepsOn && step === 1 && (
          <StepNav nextLabel="Continuar" disabled={!identificationReady} onNext={() => setStep(2)} />
        )}

      {!onlyPayment && stepsOn && step > 2 && (
        <StepSummary
          title={s.deliveryTitle}
          lines={[
            `${shipping.street}, ${shipping.number}${shipping.neighborhood ? ` - ${shipping.neighborhood}` : ""}`,
            `${shipping.city}-${shipping.province} | CEP ${shipping.postal_code}`,
            (shippingMethods.find((m) => m.id === shippingId)?.name ?? cart.shipping_methods?.at(-1)?.name ?? ""),
          ].filter(Boolean)}
          onEdit={() => setStep(2)}
        />
      )}
      {!onlyPayment && (!stepsOn || step === 2) && (
      <Section title={s.deliveryTitle} step={2} showStep={s.showStepCounter}>
        {!editingAddress && (
          <button
            type="button"
            onClick={() => {
              setShipping(emptyAddress())
              setEditingAddress(true)
            }}
            className="w-fit text-[14px] text-[var(--checkout-accent)]"
            data-testid="new-address-button"
          >
            + {t("New address")}
          </button>
        )}
        {editingAddress ? (
          <AddressFields value={shipping} onChange={setShipping} prefix="shipping" cepLookup={s.cepLookup} />
        ) : (
          <div
            className="checkout-field flex items-center gap-3 rounded-lg border border-[var(--checkout-accent)] bg-[var(--checkout-accent-soft)] px-4 py-3.5 text-[14px] ring-1 ring-[var(--checkout-accent)]"
            data-testid="shipping-address-summary"
          >
            <span aria-hidden className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-[var(--checkout-accent)]">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--checkout-accent)]" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-medium">
                {shipping.street}, {shipping.number}
                {shipping.neighborhood && ` - ${shipping.neighborhood}`}
              </span>
              <span className="text-[#707070]">
                {shipping.city}-{shipping.province} | CEP {shipping.postal_code}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setEditingAddress(true)}
              className="text-[#707070] hover:text-[#111111]"
              aria-label={t("Edit address")}
              data-testid="edit-address-button"
            >
              <PencilSquare />
            </button>
            <button
              type="button"
              onClick={() => {
                setShipping(emptyAddress())
                setEditingAddress(true)
              }}
              className="text-[#707070] hover:text-[#111111]"
              aria-label={t("Remove address")}
              data-testid="remove-address-button"
            >
              <Trash />
            </button>
          </div>
        )}
        <ErrorMessage error={addressError} data-testid="address-error-message" />

        <div className="mt-2 flex flex-col gap-3 border-t border-[#e6e6e6] pt-5">
          <h3 className="text-[16px]">{s.deliveryMethodTitle}</h3>
          {savingAddress ? (
            <Notice>
              <span className="inline-flex items-center gap-2"><Spinner /> {t("Updating address...")}</span>
            </Notice>
          ) : !hasAddress ? (
            <Notice>{t("Enter your shipping address to view available shipping methods.")}</Notice>
          ) : shippingMethods.length === 0 ? (
            <Notice>{t("No shipping methods available for this address.")}</Notice>
          ) : (
            <div className="flex flex-col gap-2" data-testid="delivery-options-container">
              {shippingMethods.map((option) => {
                const amount = option.price_type === "flat" ? option.amount : calculated[option.id]
                return (
                  <OptionCard
                    key={option.id}
                    selected={option.id === shippingId}
                    onSelect={() => chooseShipping(option.id)}
                    disabled={settingShipping}
                    data-testid="delivery-option-radio"
                    trailing={
                      <span className="text-[14px] font-medium">
                        {typeof amount !== "number" ? (
                          <Spinner />
                        ) : amount === 0 ? (
                          s.freeShippingLabel
                        ) : (
                          convertToLocale({ amount, currency_code: cart.currency_code })
                        )}
                      </span>
                    }
                  >
                    <span>{option.name}</span>
                  </OptionCard>
                )
              })}
            </div>
          )}
          <ErrorMessage error={shippingError} data-testid="delivery-option-error-message" />
          {extras.deliveryNote && <p className="text-[13px] text-[#707070]" data-testid="delivery-note">{extras.deliveryNote}</p>}
        </div>
      </Section>
      )}
        {!onlyPayment && stepsOn && step === 2 && (
          <StepNav nextLabel="Continuar" disabled={!(hasAddress && hasShippingMethod)} onBack={() => setStep(1)} onNext={() => setStep(3)} />
        )}

      {(onlyPayment || !stepsOn || step === 3) && (
      <Section title={s.paymentTitle} step={3} showStep={s.showStepCounter}>
        <div className="checkout-field flex flex-col gap-4 rounded-lg border border-[#dedede] bg-white p-4">
        {paymentMethods.length === 0 ? (
          <Notice>{t("No payment methods available.")}</Notice>
        ) : (
          <div className="flex flex-col gap-3">
            {paymentMethods.map((method) => {
              const kind = paymentKind(method.id)
              const info = getPaymentInfo(method.id)
              const selected = paymentId === method.id
              const title =
                isMercadoPago(method.id) ? "Cartão ou Pix" : kind === "card" ? t("Credit card") : kind === "pix" ? "Pix" : kind === "boleto" ? "Boleto" : t(info?.title ?? "") || method.id
              return (
                <div key={method.id} className={selected ? "checkout-field flex flex-col overflow-hidden rounded-lg border border-[var(--checkout-accent)] bg-white" : "flex flex-col"}>
                  <OptionCard
                    selected={selected}
                    onSelect={() => choosePayment(method.id)}
                    disabled={settingPayment}
                    className={selected ? "py-4 !rounded-none !border-0 !ring-0 !shadow-none" : "py-4"}
                    data-testid="payment-option-radio"
                  >
                    <span className="flex items-center gap-2 text-[16px]">
                      {kind === "card" && <CardIcon />}
                      {kind === "pix" && <PixIcon />}
                      {kind === "boleto" && <BoletoIcon />}
                      {kind === "other" && <span className="text-[#707070]">{info?.icon ?? <CreditCard />}</span>}
                      {title}
                    </span>
                  </OptionCard>

                  {selected && (
                    <div
                      className="flex flex-col gap-4 border-t border-[#e6e6e6] bg-[#fafafa] p-4 text-[13px] text-[#444444]"
                      data-testid="payment-panel"
                    >
                      {isStripeLike(method.id) &&
                        (activeSession && stripeReady ? (
                          <PaymentElement
                            options={{ layout: "accordion" }}
                            onChange={(e) => {
                              setPaymentError(null)
                              setPaymentComplete(e.complete)
                            }}
                            onLoadError={(e) => {
                              setPaymentComplete(false)
                              setPaymentError(getPaymentErrorMessage(e.error) ?? t("Could not load the payment methods."))
                            }}
                          />
                        ) : null)}
                      {isManual(method.id) && (
                        <>
                          <p>{s.manualPaymentNote}</p>
                          {process.env.NODE_ENV === "development" && <PaymentTest className="w-fit" />}
                        </>
                      )}
                      {preview && <PaymentExample kind={kind} />}
                      {kind === "boleto" && extras.boletoNote && (
                        <p data-testid="boleto-note">{extras.boletoNote}</p>
                      )}
                      <ErrorMessage error={paymentError} data-testid="payment-method-error-message" />
                      {/* Efeito surpresa: a oferta só aparece depois de endereço e frete. */}
                      {(preview || (hasAddress && hasShippingMethod)) && (
                        <OrderBump settings={s} cart={cart} preview={preview} />
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        <div className="mt-2 flex flex-col gap-4">
          {!hasShippingMethod && (
          <p className="text-center text-[13px] text-[#707070]">
            {t("Fill in your address and choose a shipping method to pay.")}
          </p>
        )}
        {preview ? (
          <button type="button" className="checkout-btn h-[52px] w-full rounded-[var(--default-radius)] bg-[var(--btn1-bg)] text-[16px] font-semibold text-[var(--btn1-text)]">
            {payLabel}
          </button>
        ) : (
          <PaymentButton cart={cart} disabled={!canPay} label={payLabel} data-testid="submit-order-button" />
        )}
        {s.showTerms && (
          <p className="text-[12px] text-[#707070]">
            {s.termsText}{" "}
            <LocalizedClientLink href={s.termsUrl} className="text-[var(--checkout-accent)] underline">
              {s.termsLabel}
            </LocalizedClientLink>
            .
          </p>
          )}
        </div>
        </div>
      </Section>
      )}
      <Testimonies proofs={extras.proofs} cart={cart} className="small:hidden" />
        {!onlyPayment && stepsOn && step === 3 && <StepNav onBack={() => setStep(2)} />}
    </div>
  )
}

export default CheckoutForm
