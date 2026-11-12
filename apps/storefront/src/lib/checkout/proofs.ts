// Provas sociais do Checkout (formato do painel). Sem chamadas de API.
export interface Testimonial {
  id: string
  photoDataUrl: string | null
  stars: number
  personName: string
  text: string
}

export interface Proof {
  id: string
  active: boolean
  name: string
  productIds: string[]
  testimonials: Testimonial[]
}

const PHOTO = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/

const clean = (raw: unknown): Testimonial[] =>
  Array.isArray(raw)
    ? raw
        .filter((t): t is Record<string, unknown> => Boolean(t) && typeof t === "object")
        .map((t) => ({
          id: String(t.id ?? ""),
          photoDataUrl: typeof t.photoDataUrl === "string" && PHOTO.test(t.photoDataUrl) ? t.photoDataUrl : null,
          stars: typeof t.stars === "number" && Number.isInteger(t.stars) && t.stars >= 1 && t.stars <= 5 ? t.stars : 5,
          personName: typeof t.personName === "string" ? t.personName.slice(0, 60) : "",
          text: typeof t.text === "string" ? t.text.slice(0, 220) : "",
        }))
        .filter((t) => t.text.trim())
    : []

/** Lê as provas salvas no painel e descarta o que estiver fora do formato. */
export const readProofs = (raw: unknown): Proof[] => {
  const items = (raw as { items?: unknown } | null | undefined)?.items
  if (!Array.isArray(items)) return []
  return items
    .filter((p): p is Record<string, unknown> => Boolean(p) && typeof p === "object")
    .map((p) => ({
      id: String(p.id ?? ""),
      active: p.active !== false,
      name: typeof p.name === "string" ? p.name : "",
      productIds: Array.isArray(p.productIds) ? p.productIds.filter((x: unknown): x is string => typeof x === "string") : [],
      testimonials: clean(p.testimonials),
    }))
}

/** Depoimentos ativos que valem para os produtos do carrinho (sem produtos escolhidos = todos). */
export const selectTestimonials = (proofs: Proof[], productIds: string[]): Testimonial[] =>
  proofs
    .filter((p) => p.active && (p.productIds.length === 0 || p.productIds.some((id) => productIds.includes(id))))
    .flatMap((p) => p.testimonials)
