import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

interface OrderRow {
  id: string
  display_id: string | number | null
  email: string | null
  items?: { product_id: string | null; product_title: string | null }[]
}

export interface NotifyTarget {
  order_id: string
  display_id: number | null
  email: string
  product_titles: string[]
}

/**
 * Pedidos em aberto (pending) que contêm algum dos produtos informados.
 * Cada pedido vira um destinatário, com os nomes dos produtos afetados.
 */
export const findOpenOrdersForProductsStep = createStep(
  "find-open-orders-for-products",
  async (input: { product_ids: string[] }, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "order",
      fields: ["id", "display_id", "email", "items.product_id", "items.product_title"],
      filters: { status: "pending" },
      pagination: { take: 500, skip: 0 },
    })

    const targets: NotifyTarget[] = []
    for (const order of data as OrderRow[]) {
      const items = (order.items ?? []).filter(
        (item): item is { product_id: string; product_title: string | null } =>
          Boolean(item.product_id) && input.product_ids.includes(item.product_id as string)
      )
      if (!order.email || items.length === 0) continue
      const product_titles = [...new Set(items.map((item) => item.product_title).filter(Boolean))] as string[]
      targets.push({
        order_id: order.id,
        display_id: order.display_id ? Number(order.display_id) : null,
        email: order.email,
        product_titles,
      })
    }
    return new StepResponse(targets)
  }
)

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

const buildEmail = (target: NotifyTarget) => {
  const order = target.display_id ? `#${target.display_id}` : target.order_id
  const products = target.product_titles.map((title) => `<li>${escapeHtml(title)}</li>`).join("")
  return {
    subject: `Pedido ${order}: item indisponível`,
    html: `<p>Olá,</p>
<p>Infelizmente, os itens abaixo do seu pedido ${escapeHtml(order)} não estão mais disponíveis:</p>
<ul>${products}</ul>
<p>Em caso de dúvidas, entre em contato com o nosso suporte.</p>`,
  }
}

/**
 * Envia um email por pedido pela API da Resend. Uma falha não interrompe os demais envios.
 * Requer RESEND_API_KEY e RESEND_FROM no ambiente.
 */
export const sendUnavailableProductsEmailsStep = createStep(
  "send-unavailable-products-emails",
  async (targets: NotifyTarget[]) => {
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.RESEND_FROM
    if (!apiKey || !from) {
      throw new Error("RESEND_API_KEY e RESEND_FROM precisam estar configurados para enviar emails.")
    }

    let sent = 0
    let failed = 0
    for (const target of targets) {
      const { subject, html } = buildEmail(target)
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to: [target.email], subject, html }),
        })
        if (response.ok) sent += 1
        else failed += 1
      } catch {
        failed += 1
      }
    }
    return new StepResponse({ sent, failed })
  }
)
