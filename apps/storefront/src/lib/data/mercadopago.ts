"use server"

import { sdk } from "@lib/config"
import { isMercadoPago } from "@lib/constants"
import { HttpTypes } from "@medusajs/types"
import { unstable_rethrow } from "next/navigation"
import { placeOrder } from "./cart"
import { getAuthHeaders, getCartId } from "./cookies"

export type MercadoPagoPix = {
  qr_code: string
  qr_code_base64: string
  ticket_url: string | null
}

export type MercadoPagoResult =
  | { status: "pix"; pix: MercadoPagoPix }
  | { status: "pending" }
  | { status: "error"; error: string }

/** O que o navegador envia para o provedor. O backend trata tudo como não confiável. */
export type MercadoPagoClientData = {
  payment_method: "pix" | "card"
  token?: string
  payment_method_id?: string
  issuer_id?: string
  installments?: number
  payer_email?: string | null
  identification?: { type?: string; number?: string }
}

const DECLINED_ERROR = "Pagamento recusado. Tente outro cartão ou pague com Pix."
const GENERIC_ERROR = "Não foi possível processar o pagamento. Tente novamente."

const getMercadoPagoSession = async (cartId: string) => {
  // Sem `fields`, o Medusa Cloud aceita a consulta e devolve as sessões de pagamento.
  const { cart } = await sdk.client.fetch<HttpTypes.StoreCartResponse>(
    `/store/carts/${cartId}`,
    {
      method: "GET",
      headers: { ...(await getAuthHeaders()) },
      cache: "no-store",
    }
  )

  const session = cart.payment_collection?.payment_sessions?.find((s) =>
    isMercadoPago(s.provider_id)
  )

  return session && { collectionId: cart.payment_collection!.id, session }
}

/** Lê o estado da sessão depois de tentar concluir o pedido. */
const resultOf = async (cartId: string): Promise<MercadoPagoResult> => {
  const current = await getMercadoPagoSession(cartId)
  const session = current?.session

  if (session?.status === "error") {
    return { status: "error", error: DECLINED_ERROR }
  }

  const action = session?.data?.action as MercadoPagoPix | null | undefined
  if (session?.status === "requires_more" && action?.qr_code) {
    return { status: "pix", pix: action }
  }

  if (session?.status === "pending") {
    return { status: "pending" }
  }

  return { status: "error", error: GENERIC_ERROR }
}

/**
 * Envia os dados do cartão (token do Brick) ou do Pix ao backend, então tenta concluir o pedido.
 * Com pagamento aprovado, `placeOrder` redireciona para a confirmação. Caso contrário, devolve o
 * QR code do Pix ou o status para o componente acompanhar.
 */
export async function submitMercadoPagoPayment(
  clientData: MercadoPagoClientData
): Promise<MercadoPagoResult> {
  const id = await getCartId()
  const current = id ? await getMercadoPagoSession(id) : undefined

  if (!id || !current) {
    return { status: "error", error: GENERIC_ERROR }
  }

  try {
    await sdk.store.payment.updatePaymentSession(
      current.collectionId,
      current.session.id,
      { client_data: clientData },
      {},
      { ...(await getAuthHeaders()) }
    )

    await placeOrder(id)
  } catch (error) {
    unstable_rethrow(error)
  }

  return resultOf(id)
}

/**
 * Chamada pelo componente enquanto espera o Pix ser pago. O webhook autoriza a sessão no backend;
 * quando isso acontece, o pedido é concluído aqui.
 */
export async function checkMercadoPagoPayment(): Promise<MercadoPagoResult> {
  const id = await getCartId()
  const current = id ? await getMercadoPagoSession(id) : undefined

  if (!id || !current) {
    return { status: "error", error: GENERIC_ERROR }
  }

  if (current.session.status === "error") {
    return { status: "error", error: DECLINED_ERROR }
  }

  if (current.session.status === "authorized") {
    try {
      await placeOrder(id)
    } catch (error) {
      unstable_rethrow(error)
    }
    return { status: "error", error: GENERIC_ERROR }
  }

  return { status: "pending" }
}
