"use client"

import { isMercadoPago } from "@lib/constants"
import {
  checkMercadoPagoPayment,
  MercadoPagoClientData,
  MercadoPagoPix,
  MercadoPagoResult,
  submitMercadoPagoPayment,
} from "@lib/data/mercadopago"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import { useEffect, useState } from "react"
import ErrorMessage from "../error-message"

const publicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY
const SDK_URL = "https://sdk.mercadopago.com/js/v2"
const CARD_CONTAINER_ID = "mercadopago-card-brick"
const POLL_INTERVAL_MS = 4000
const GENERIC_CARD_ERROR = "Não foi possível carregar o formulário de cartão. Atualize a página."

// Campos que o Card Payment Brick entrega ao enviar o formulário.
type CardFormData = {
  token: string
  payment_method_id: string
  issuer_id?: string
  installments?: number
  payer?: { email?: string; identification?: { type?: string; number?: string } }
}

const PAY_BUTTON_CLASS =
  "checkout-btn w-full !h-[52px] !rounded-[var(--default-radius)] !bg-[var(--btn1-bg)] !text-[var(--btn1-text)] text-[16px] font-semibold hover:opacity-90"

type MercadoPagoBrickController = { unmount: () => void }
type MercadoPagoSdk = {
  bricks: () => {
    create: (
      brick: "cardPayment",
      containerId: string,
      settings: Record<string, unknown>
    ) => Promise<MercadoPagoBrickController>
  }
}

declare global {
  interface Window {
    MercadoPago?: new (key: string, options?: { locale?: string }) => MercadoPagoSdk
  }
}

/** Carrega o SDK do Mercado Pago uma vez por página. */
const loadSdk = () =>
  new Promise<void>((resolve, reject) => {
    if (window.MercadoPago) {
      resolve()
      return
    }

    const script = document.createElement("script")
    script.src = SDK_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Mercado Pago SDK failed to load"))
    document.body.appendChild(script)
  })

type MercadoPagoPaymentButtonProps = {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}

// Cartão (Card Payment Brick) e Pix. O botão de pagar fica dentro de cada opção, como no Adyen.
const MercadoPagoPaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: MercadoPagoPaymentButtonProps) => {
  const session = cart.payment_collection?.payment_sessions?.find((s) =>
    isMercadoPago(s.provider_id)
  )
  const amount = Number(session?.data?.amount ?? cart.total ?? 0)
  // Se o Pix já foi gerado (página recarregada ou aguardando), mostra o mesmo QR code.
  const existingPix = session?.data?.action as MercadoPagoPix | null | undefined

  const [method, setMethod] = useState<"card" | "pix">("card")
  const [pix, setPix] = useState<MercadoPagoPix | null>(existingPix?.qr_code ? existingPix : null)
  const [awaiting, setAwaiting] = useState(false)
  const [cpf, setCpf] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleResult = (result: MercadoPagoResult) => {
    if (result.status === "pix") {
      setPix(result.pix)
      return
    }
    if (result.status === "pending") {
      setAwaiting(true)
      return
    }
    setErrorMessage(result.error)
  }

  // Monta o formulário de cartão. O Brick entrega o token, que vai ao backend no envio.
  useEffect(() => {
    if (method !== "card" || pix || notReady || !publicKey || !session) {
      return
    }

    let cancelled = false
    let controller: MercadoPagoBrickController | undefined

    const mount = async () => {
      await loadSdk()
      if (cancelled || !window.MercadoPago) {
        return
      }

      const mp = new window.MercadoPago(publicKey, { locale: "pt-BR" })
      const created = await mp.bricks().create("cardPayment", CARD_CONTAINER_ID, {
        initialization: { amount, payer: { email: cart.email ?? undefined } },
        callbacks: {
          onError: () => setErrorMessage(GENERIC_CARD_ERROR),
          onSubmit: async (formData: CardFormData) => {
            setErrorMessage(null)
            const clientData: MercadoPagoClientData = {
              payment_method: "card",
              token: formData.token,
              payment_method_id: formData.payment_method_id,
              issuer_id: formData.issuer_id,
              installments: formData.installments,
              payer_email: formData.payer?.email ?? cart.email,
              identification: formData.payer?.identification,
            }
            handleResult(await submitMercadoPagoPayment(clientData))
          },
        },
      })

      if (cancelled) {
        created.unmount()
        return
      }
      controller = created
    }

    mount().catch(() => setErrorMessage(GENERIC_CARD_ERROR))

    return () => {
      cancelled = true
      controller?.unmount()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method, pix, notReady, amount, cart.email])

  // Enquanto o Pix (ou um cartão em análise) não é confirmado, consulta o backend.
  useEffect(() => {
    if (!pix && !awaiting) {
      return
    }

    const timer = setInterval(async () => {
      const result = await checkMercadoPagoPayment()
      if (result.status === "error") {
        setAwaiting(false)
        setPix(null)
        setErrorMessage(result.error)
      }
    }, POLL_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [pix, awaiting])

  if (notReady) {
    return null
  }

  if (pix) {
    return (
      <div className="flex flex-col items-center gap-3" data-testid={dataTestId}>
        <p className="text-center text-[14px] text-[#444444]">
          Escaneie o QR code no app do seu banco ou copie o código abaixo.
        </p>
        <img
          src={`data:image/png;base64,${pix.qr_code_base64}`}
          alt="QR code do Pix"
          className="h-56 w-56"
        />
        <textarea
          readOnly
          value={pix.qr_code}
          rows={3}
          className="w-full rounded-md border border-[#dedede] bg-white p-2 text-[12px]"
        />
        <Button
          variant="secondary"
          onClick={() => navigator.clipboard.writeText(pix.qr_code)}
          className="w-full"
        >
          Copiar código Pix
        </Button>
        <p className="text-center text-[13px] text-[#707070]">Aguardando a confirmação do pagamento…</p>
        <ErrorMessage error={errorMessage} />
      </div>
    )
  }

  const cpfDigits = cpf.replace(/\D/g, "")

  const submitPix = async () => {
    setSubmitting(true)
    setErrorMessage(null)
    const result = await submitMercadoPagoPayment({
      payment_method: "pix",
      payer_email: cart.email,
      identification: { type: "CPF", number: cpfDigits },
    })
    setSubmitting(false)
    handleResult(result)
  }

  return (
    <div className="flex flex-col gap-3" data-testid={dataTestId}>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant={method === "card" ? "primary" : "secondary"}
          onClick={() => setMethod("card")}
        >
          Cartão
        </Button>
        <Button
          variant={method === "pix" ? "primary" : "secondary"}
          onClick={() => setMethod("pix")}
        >
          Pix
        </Button>
      </div>

      {method === "card" ? (
        <div id={CARD_CONTAINER_ID} />
      ) : (
        <>
          <label className="flex flex-col gap-1 text-[13px] text-[#444444]">
            CPF
            <input
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              inputMode="numeric"
              placeholder="000.000.000-00"
              className="h-[44px] rounded-md border border-[#dedede] bg-white px-3"
            />
          </label>
          <Button
            disabled={cpfDigits.length !== 11 || submitting}
            isLoading={submitting}
            onClick={submitPix}
            size="large"
            className={PAY_BUTTON_CLASS}
          >
            Gerar Pix
          </Button>
        </>
      )}

      <ErrorMessage error={errorMessage} />
    </div>
  )
}

export default MercadoPagoPaymentButton
