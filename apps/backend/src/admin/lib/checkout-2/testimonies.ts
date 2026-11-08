export type IconKey = "shield" | "truck" | "star" | "heart" | "lock" | "badge"

export interface Testimony {
  id: string
  icon: IconKey
  title: string
  text: string
  active: boolean
}

export interface TestimoniesStore {
  items: Testimony[]
}

export const TESTIMONIES_KEY = "checkout-testimonies:v1"
export const TESTIMONIES_DEFAULTS: TestimoniesStore = { items: [] }

export const ICON_LABELS: Record<IconKey, string> = {
  shield: "Escudo",
  truck: "Caminhão",
  star: "Estrela",
  heart: "Coração",
  lock: "Cadeado",
  badge: "Selo",
}

export const TESTIMONY_LIMITS = { title: 40, text: 140, items: 10 }

export function validateTestimony(
  t: Pick<Testimony, "title" | "text">
): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!t.title.trim()) {
    errors.title = "Dê um título à prova social."
  } else if (t.title.length > TESTIMONY_LIMITS.title) {
    errors.title = `No máximo ${TESTIMONY_LIMITS.title} caracteres.`
  }
  if (!t.text.trim()) {
    errors.text = "Escreva o texto que o cliente vai ler."
  } else if (t.text.length > TESTIMONY_LIMITS.text) {
    errors.text = `No máximo ${TESTIMONY_LIMITS.text} caracteres.`
  }
  return errors
}
