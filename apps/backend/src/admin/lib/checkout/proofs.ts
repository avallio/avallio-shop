// Provas sociais do Checkout: cada prova tem depoimentos com foto, estrelas e texto,
// e pode ser limitada a alguns produtos (sem produtos = vale para todos).
import { readStore, writeStore } from "../shared/storage"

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

export interface ProofsStore {
  items: Proof[]
}

export const PROOFS_DEFAULTS: ProofsStore = { items: [] }
export const PROOFS_KEY = "checkout-1-proofs:v1"
export const TEXT_LIMIT = 220
export const NAME_LIMIT = 60
export const PHOTO_MAX_BYTES = 150 * 1024
const PHOTO_PATTERN = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/

export const newId = () => Math.random().toString(36).slice(2, 10)

export const newTestimonial = (): Testimonial => ({
  id: newId(),
  photoDataUrl: null,
  stars: 5,
  personName: "",
  text: "",
})

export const newProof = (): Proof => ({
  id: newId(),
  active: true,
  name: "",
  productIds: [],
  testimonials: [newTestimonial()],
})

export const getProofs = () => readStore(PROOFS_KEY, PROOFS_DEFAULTS)

/** Mensagem da primeira falha encontrada; vazio quando tudo está certo. */
export function validateProofs(s: ProofsStore): Record<string, string> {
  const errors: Record<string, string> = {}
  s.items.forEach((proof, i) => {
    if (!proof.name.trim()) errors[`p${i}`] = `A prova social ${i + 1} precisa de um nome.`
    proof.testimonials.forEach((t, j) => {
      const where = `Prova ${i + 1}, depoimento ${j + 1}`
      if (!t.text.trim()) errors[`t${i}-${j}`] = `${where}: escreva o depoimento.`
      else if (t.text.length > TEXT_LIMIT) errors[`t${i}-${j}`] = `${where}: no máximo ${TEXT_LIMIT} caracteres.`
      if (t.personName.length > NAME_LIMIT) errors[`n${i}-${j}`] = `${where}: nome com no máximo ${NAME_LIMIT} caracteres.`
      if (!Number.isInteger(t.stars) || t.stars < 1 || t.stars > 5) errors[`s${i}-${j}`] = `${where}: use de 1 a 5 estrelas.`
      if (t.photoDataUrl !== null && (!PHOTO_PATTERN.test(t.photoDataUrl) || t.photoDataUrl.length > PHOTO_MAX_BYTES * 1.4))
        errors[`f${i}-${j}`] = `${where}: foto .jpg ou .png de até 150 KB.`
    })
  })
  return errors
}

export async function saveProofs(s: ProofsStore) {
  const errors = validateProofs(s)
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0])
  return writeStore(PROOFS_KEY, s)
}
