export type Gateway = "appmax" | "pagarme" | "mercadopago" | "stripe"

export const GATEWAYS: { value: Gateway; label: string }[] = [
  { value: "appmax", label: "Appmax" },
  { value: "pagarme", label: "Pagar.me" },
  { value: "mercadopago", label: "Mercado Pago" },
  { value: "stripe", label: "Stripe" },
]

export interface Affiliation {
  id: string
  gateway: Gateway
  name: string
  active: boolean
}

export type MethodKey =
  | "visa"
  | "mastercard"
  | "amex"
  | "elo"
  | "hipercard"
  | "diners"
  | "discover"
  | "aura"
  | "boleto"
  | "deposit"
  | "pix"
  | "pix_installments"

export const METHODS: {
  key: MethodKey
  label: string
  group: "card" | "other"
}[] = [
  { key: "amex", label: "American Express", group: "card" },
  { key: "visa", label: "Visa", group: "card" },
  { key: "diners", label: "Diners", group: "card" },
  { key: "mastercard", label: "Mastercard", group: "card" },
  { key: "discover", label: "Discover", group: "card" },
  { key: "aura", label: "Aura", group: "card" },
  { key: "elo", label: "Elo", group: "card" },
  { key: "hipercard", label: "Hipercard", group: "card" },
  { key: "boleto", label: "Boleto bancário", group: "other" },
  { key: "deposit", label: "Depósito bancário", group: "other" },
  { key: "pix", label: "Pix", group: "other" },
  { key: "pix_installments", label: "Pix parcelado", group: "other" },
]

export interface PaymentsStore {
  affiliations: Affiliation[]
  routing: Partial<Record<MethodKey, string | null>>
  retryEnabled: boolean
}

export const PAYMENTS_KEY = "checkout-payments:v1"
export const PAYMENTS_DEFAULTS: PaymentsStore = {
  affiliations: [],
  routing: {},
  retryEnabled: false,
}

const NAME_MAX = 60

export const gatewayLabel = (g: string) =>
  GATEWAYS.find((x) => x.value === g)?.label ?? g

export function validateAffiliation(
  name: string,
  gateway: string,
  others: Affiliation[]
): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!gateway) {
    errors.gateway = "Escolha o gateway."
  }
  const n = name.trim()
  if (!n) {
    errors.name = "Dê um nome à afiliação."
  } else if (n.length > NAME_MAX) {
    errors.name = `No máximo ${NAME_MAX} caracteres.`
  } else if (
    others.some((a) => a.name.trim().toLowerCase() === n.toLowerCase())
  ) {
    errors.name = "Já existe uma afiliação com esse nome."
  }
  return errors
}

/** A retentativa só faz sentido com 2 ou mais afiliações ativas. */
export const canRetry = (s: PaymentsStore) =>
  s.affiliations.filter((a) => a.active).length >= 2

/** Liga ou desliga uma afiliação. Sem afiliações suficientes, a retentativa é desligada. */
export function toggleAffiliation(s: PaymentsStore, id: string): PaymentsStore {
  const affiliations = s.affiliations.map((x) =>
    x.id === id ? { ...x, active: !x.active } : x
  )
  const next = { ...s, affiliations }
  return canRetry(next) ? next : { ...next, retryEnabled: false }
}

/** Remove uma afiliação e solta os meios de pagamento que a usavam. */
export function removeAffiliation(s: PaymentsStore, id: string): PaymentsStore {
  const routing = { ...s.routing }
  for (const k of Object.keys(routing) as MethodKey[]) {
    if (routing[k] === id) {
      routing[k] = null
    }
  }
  const affiliations = s.affiliations.filter((a) => a.id !== id)
  const next = { ...s, affiliations, routing }
  return canRetry(next) ? next : { ...next, retryEnabled: false }
}
