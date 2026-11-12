import { readProofs, selectTestimonials } from "@lib/checkout/proofs"
import type { HttpTypes } from "@medusajs/types"

/** Provas sociais do checkout (Checkout): depoimentos com foto, estrelas e texto, uns abaixo dos outros. */
const Testimonies = ({
  proofs,
  cart,
  className,
}: {
  proofs: unknown
  cart: HttpTypes.StoreCart
  className?: string
}) => {
  const productIds = (cart.items ?? []).map((i) => i.product_id ?? "")
  const items = selectTestimonials(readProofs(proofs), productIds)
  if (!items.length) return null
  return (
    <ul className={`flex flex-col gap-3 ${className ?? ""}`} data-testid="testimonies">
      {items.map((t) => (
        <li key={t.id} className="flex gap-3 rounded-lg border border-[#e6e6e6] bg-white p-4">
          {t.photoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={t.photoDataUrl} alt={t.personName} className="h-12 w-12 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[16px] font-semibold text-[#707070]">
              {(t.personName || "?").charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[14px] font-semibold text-[#111111]">{t.personName}</span>
              <span className="shrink-0 text-[13px] tracking-tight text-[#F5B301]" aria-label={`${t.stars} de 5 estrelas`}>
                {"★".repeat(t.stars)}
                <span className="text-[#dcdcdc]">{"★".repeat(5 - t.stars)}</span>
              </span>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-[#555555]">{t.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default Testimonies
