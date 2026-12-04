import crypto from "crypto"
import {
  AbstractPaymentProvider,
  MedusaError,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"

const API_URL = "https://api.mercadopago.com"

export interface MercadoPagoOptions {
  /** Access token da conta (APP_USR-... em produção, TEST-... no sandbox). */
  accessToken: string
  /** Chave secreta do webhook, em Suas integrações > Webhooks. */
  webhookSecret: string
  /** Captura na aprovação. Com `false`, a captura fica para o painel (capturePayment). */
  capture?: boolean
}

/** Dados que o storefront envia em `data.client`. Tratados como não confiáveis. */
export interface MercadoPagoClientData {
  payment_method?: "pix" | "card" | null
  token?: string | null
  payment_method_id?: string | null
  issuer_id?: string | null
  installments?: number | null
  payer_email?: string | null
  identification?: { type?: string; number?: string } | null
}

export interface MercadoPagoPixAction {
  qr_code: string
  qr_code_base64: string
  ticket_url: string | null
}

export interface MercadoPagoSessionData {
  session_id: string
  amount: number
  currency: string
  payment_id: string | null
  payment_status: string | null
  status_detail: string | null
  action: MercadoPagoPixAction | null
  attempt: number
  client?: MercadoPagoClientData | null
  payer_email?: string | null
}

type MercadoPagoPayment = {
  id: number | string
  status: string
  status_detail?: string
  external_reference?: string | null
  transaction_amount?: number
  point_of_interaction?: {
    transaction_data?: {
      qr_code?: string
      qr_code_base64?: string
      ticket_url?: string
    }
  }
}

const round = (value: unknown) => Math.round(Number(value) * 100) / 100

/**
 * Traduz o status do Mercado Pago para o da sessão do Medusa. Pix pendente
 * com QR code vira `requires_more`, para o storefront mostrar o código.
 */
const toSessionStatus = (
  paymentStatus: string | null | undefined,
  action: MercadoPagoPixAction | null
): PaymentSessionStatus => {
  switch (paymentStatus) {
    case "approved":
    case "authorized":
      return PaymentSessionStatus.AUTHORIZED
    case "rejected":
      return PaymentSessionStatus.ERROR
    case "cancelled":
      return PaymentSessionStatus.CANCELED
    case "pending":
    case "in_process":
      return action ? PaymentSessionStatus.REQUIRES_MORE : PaymentSessionStatus.PENDING
    default:
      return PaymentSessionStatus.PENDING
  }
}

class MercadoPagoProviderService extends AbstractPaymentProvider<MercadoPagoOptions> {
  static identifier = "mercadopago"

  protected readonly options_: MercadoPagoOptions
  protected readonly logger_: Logger

  static validateOptions(options: Record<string, unknown>) {
    for (const key of ["accessToken", "webhookSecret"]) {
      if (!options[key]) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Required option \`${key}\` is missing in the Mercado Pago payment provider`
        )
      }
    }
  }

  constructor(container: { logger: Logger }, options: MercadoPagoOptions) {
    super(container, options)
    this.options_ = options
    this.logger_ = container.logger
  }

  async initiatePayment({ amount, currency_code, data, context }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const sessionId = (data?.session_id as string) ?? ""
    const session: MercadoPagoSessionData = {
      session_id: sessionId,
      amount: round(amount),
      currency: currency_code.toUpperCase(),
      payment_id: null,
      payment_status: null,
      status_detail: null,
      action: null,
      attempt: 0,
      payer_email: context?.customer?.email ?? null,
    }

    return { id: sessionId, status: PaymentSessionStatus.PENDING, data: session as unknown as Record<string, unknown> }
  }

  async updatePayment({ amount, currency_code, data }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const session = data as unknown as MercadoPagoSessionData
    const updated = { ...session, amount: round(amount), currency: currency_code.toUpperCase() }

    // Depois de uma recusa, a nova tentativa começa uma nova cobrança. Sessões em `error` não podem concluir o carrinho.
    if (session.client && (session.payment_status === "rejected" || session.payment_status === "cancelled")) {
      return {
        status: PaymentSessionStatus.PENDING,
        data: {
          ...updated,
          attempt: (session.attempt ?? 0) + 1,
          payment_id: null,
          payment_status: null,
          status_detail: null,
          action: null,
        } as unknown as Record<string, unknown>,
      }
    }

    return { data: updated as unknown as Record<string, unknown> }
  }

  async authorizePayment({ data }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const session = data as unknown as MercadoPagoSessionData

    // Já existe cobrança (Pix aguardando ou cartão aprovado): só atualiza o status, sem criar outra.
    if (session.payment_id) {
      return this.refreshSession(session)
    }

    const client = session.client
    if (!client?.payment_method) {
      return { status: PaymentSessionStatus.PENDING, data }
    }

    const payerEmail = client.payer_email ?? session.payer_email ?? undefined
    const payer = {
      email: payerEmail,
      ...(client.identification?.number
        ? { identification: { type: client.identification.type ?? "CPF", number: client.identification.number } }
        : {}),
    }

    const body =
      client.payment_method === "pix"
        ? {
            transaction_amount: session.amount,
            description: "Pedido Avallio",
            payment_method_id: "pix",
            payer,
          }
        : {
            transaction_amount: session.amount,
            description: "Pedido Avallio",
            token: client.token,
            payment_method_id: client.payment_method_id,
            issuer_id: client.issuer_id,
            installments: client.installments ?? 1,
            payer,
            capture: this.options_.capture !== false,
          }

    const payment = await this.request<MercadoPagoPayment>(
      "POST",
      "/v1/payments",
      { ...body, external_reference: session.session_id },
      `${session.session_id}-${session.attempt ?? 0}`
    )

    const updated = this.applyPayment(session, payment)
    return { status: toSessionStatus(updated.payment_status, updated.action), data: updated as unknown as Record<string, unknown> }
  }

  async getPaymentStatus({ data }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const session = data as unknown as MercadoPagoSessionData
    return { status: toSessionStatus(session.payment_status, session.action), data }
  }

  async retrievePayment({ data }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    const session = data as unknown as MercadoPagoSessionData
    if (!session.payment_id) {
      return { data }
    }
    const payment = await this.request<MercadoPagoPayment>("GET", `/v1/payments/${session.payment_id}`)
    return { data: this.applyPayment(session, payment) as unknown as Record<string, unknown> }
  }

  async capturePayment({ data }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    const session = data as unknown as MercadoPagoSessionData
    // Com captura automática não há o que fazer. Sem ela, captura a cobrança autorizada.
    if (session.payment_id && session.payment_status === "authorized") {
      const payment = await this.request<MercadoPagoPayment>("PUT", `/v1/payments/${session.payment_id}`, { capture: true })
      return { data: this.applyPayment(session, payment) as unknown as Record<string, unknown> }
    }
    return { data }
  }

  async refundPayment({ amount, data }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const session = data as unknown as MercadoPagoSessionData
    if (session.payment_id) {
      await this.request("POST", `/v1/payments/${session.payment_id}/refunds`, { amount: round(amount) }, `refund-${session.payment_id}-${round(amount)}`)
    }
    return { data }
  }

  async cancelPayment({ data }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    const session = data as unknown as MercadoPagoSessionData
    // Só cobranças ainda não pagas (como um Pix) podem ser canceladas.
    if (session.payment_id && (session.payment_status === "pending" || session.payment_status === "in_process")) {
      const payment = await this.request<MercadoPagoPayment>("PUT", `/v1/payments/${session.payment_id}`, { status: "cancelled" })
      return { data: this.applyPayment(session, payment) as unknown as Record<string, unknown> }
    }
    return { data }
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return this.cancelPayment(input)
  }

  /**
   * O webhook do Mercado Pago só traz o id da cobrança. Os dados são buscados na API,
   * e a assinatura é conferida antes de qualquer ação.
   */
  async getWebhookActionAndData({ data, headers }: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const payload = data as { type?: string; data?: { id?: string | number } }
    const paymentId = payload?.data?.id

    if (payload?.type !== "payment" || paymentId === undefined) {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    if (!this.isValidSignature(String(paymentId), headers)) {
      this.logger_.warn("Mercado Pago webhook rejeitado: assinatura inválida.")
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const payment = await this.request<MercadoPagoPayment>("GET", `/v1/payments/${paymentId}`)
    const sessionId = payment.external_reference
    if (!sessionId) {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const amount = payment.transaction_amount ?? 0
    switch (payment.status) {
      case "approved":
      case "authorized":
        return { action: PaymentActions.AUTHORIZED, data: { session_id: sessionId, amount } }
      case "rejected":
        return { action: PaymentActions.FAILED, data: { session_id: sessionId, amount } }
      case "cancelled":
        return { action: PaymentActions.CANCELED, data: { session_id: sessionId, amount } }
      default:
        return { action: PaymentActions.PENDING, data: { session_id: sessionId, amount } }
    }
  }

  /** Assinatura do Mercado Pago: HMAC-SHA256 de "id:...;request-id:...;ts:...;" com a chave secreta. */
  protected isValidSignature(dataId: string, headers: Record<string, unknown> | undefined): boolean {
    const signature = String(headers?.["x-signature"] ?? "")
    const requestId = String(headers?.["x-request-id"] ?? "")
    const parts = Object.fromEntries(signature.split(",").map((p) => p.trim().split("=") as [string, string]))
    const ts = parts.ts
    const received = parts.v1
    if (!ts || !received) {
      return false
    }

    const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`
    const expected = crypto.createHmac("sha256", this.options_.webhookSecret).update(manifest).digest("hex")
    const a = Buffer.from(expected)
    const b = Buffer.from(received)
    return a.length === b.length && crypto.timingSafeEqual(a, b)
  }

  protected async refreshSession(session: MercadoPagoSessionData): Promise<AuthorizePaymentOutput> {
    const payment = await this.request<MercadoPagoPayment>("GET", `/v1/payments/${session.payment_id}`)
    const updated = this.applyPayment(session, payment)
    return { status: toSessionStatus(updated.payment_status, updated.action), data: updated as unknown as Record<string, unknown> }
  }

  /** Guarda o estado da cobrança na sessão e descarta os dados de pagamento enviados pelo cliente. */
  protected applyPayment(session: MercadoPagoSessionData, payment: MercadoPagoPayment): MercadoPagoSessionData {
    const tx = payment.point_of_interaction?.transaction_data
    const action: MercadoPagoPixAction | null =
      payment.status === "pending" && tx?.qr_code
        ? { qr_code: tx.qr_code, qr_code_base64: tx.qr_code_base64 ?? "", ticket_url: tx.ticket_url ?? null }
        : session.action

    return {
      ...session,
      payment_id: String(payment.id),
      payment_status: payment.status,
      status_detail: payment.status_detail ?? null,
      action,
      client: null,
    }
  }

  protected async request<T>(method: string, path: string, body?: unknown, idempotencyKey?: string): Promise<T> {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.options_.accessToken}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "X-Idempotency-Key": idempotencyKey } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })

    const json = (await res.json().catch(() => ({}))) as T & { message?: string }
    if (!res.ok) {
      this.logger_.error(`Mercado Pago ${method} ${path} falhou (${res.status}): ${json.message ?? "sem detalhe"}`)
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Mercado Pago: ${json.message ?? "falha ao processar o pagamento"}`)
    }
    return json
  }
}

export default MercadoPagoProviderService
