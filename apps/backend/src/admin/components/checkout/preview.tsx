import { Container, Heading } from "@medusajs/ui"
import { safeColor } from "../../lib/shared/colors"
import { CHECKOUT_DEFAULTS, type CheckoutSettings } from "../../lib/checkout/settings"

const radius: Record<CheckoutSettings["buttonShape"], string> = {
  rect: "0px",
  rounded: "8px",
  pill: "999px",
}

/** Prévia estática do checkout nativo com as cores e textos do rascunho. */
const hex = (v: string, fallback: string) => (/^#[0-9A-Fa-f]{6}$/.test(v) ? v : fallback)

export const CheckoutPreview = ({ settings: s }: { settings: CheckoutSettings }) => {
  const c = (k: keyof CheckoutSettings) =>
    safeColor(String(s[k]), String(CHECKOUT_DEFAULTS[k]))
  const accent = c("accentColor")
  const brands = s.cardBrands.split(",").map((b) => b.trim()).filter(Boolean)

  const Field = ({ label, value }: { label: string; value: string }) => (
    <div className="rounded-lg border border-[#dedede] bg-white px-3 py-1.5">
      <div className="text-[9px] text-[#707070]">{label}</div>
      <div className="text-[12px] text-[#111]">{value}</div>
    </div>
  )
  const Title = ({ text, step }: { text: string; step: number }) => (
    <div className="flex items-baseline justify-between">
      <span className="text-[15px] font-semibold" style={{ color: c("titleColor") }}>{text}</span>
      {s.showStepCounter && <span className="text-[10px] text-[#9a9a9a]">{step} de 3</span>}
    </div>
  )
  const Option = ({ text, selected, trailing }: { text: string; selected?: boolean; trailing?: string }) => (
    <div
      className="flex items-center gap-2 rounded-lg border px-3 py-2 text-[12px]"
      style={{
        borderColor: selected ? accent : "#dedede",
        background: selected ? c("accentSoftColor") : "#fff",
        boxShadow: selected ? `0 0 0 1px ${accent}` : undefined,
      }}
    >
      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border" style={{ borderColor: selected ? accent : "#bdbdbd" }}>
        {selected && <span className="h-2 w-2 rounded-full" style={{ background: accent }} />}
      </span>
      <span className="flex-1">{text}</span>
      {trailing && <span className="font-medium">{trailing}</span>}
    </div>
  )

  return (
    <Container className="p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Prévia</Heading>
      </div>
      <div className="overflow-hidden rounded-b-lg border-t text-[#111]" style={{ fontFamily: "Inter, sans-serif" }}>
        <div className="relative flex items-center justify-between border-b border-[#e6e6e6] bg-white px-4 py-3">
          <div
            className={
              s.logoPosition === "center"
                ? "absolute left-1/2 -translate-x-1/2"
                : s.logoPosition === "right"
                  ? "ml-auto"
                  : ""
            }
          >
            {s.logoDataUrl ? (
              <img src={s.logoDataUrl} alt="" className="h-7 w-auto max-w-[140px] object-contain" />
            ) : (
              <span className="text-[14px] font-bold uppercase">{s.storeName || "Loja"}</span>
            )}
          </div>
          {s.showCartIcon && <span style={{ color: accent }}>🛍</span>}
        </div>
        {s.headerBannerDataUrl && (
          <img src={s.headerBannerDataUrl} alt="" className="block h-auto w-full" />
        )}
        <div className="px-4 py-3 text-[12px]" style={{ background: c("summaryBg") }}>
          <div className="flex justify-between">
            <span style={{ color: accent }}>Resumo do pedido ⌄</span>
            <span className="font-semibold" style={{ color: hex(s.totalColor, "#111111") }}>R$ 80,00</span>
          </div>
          {s.showSavings && <div className="mt-1 text-[10px] font-semibold uppercase" style={{ color: hex(s.discountColor, "#111111") }}>Economia total R$ 20,00</div>}
        </div>
        <div className="flex flex-col gap-4 bg-white p-4">
          <div className="flex flex-col gap-2">
            <Title text={s.identificationTitle} step={1} />
            <Field label="Nome completo" value="Maria da Silva" />
            <Field label="E-mail" value="maria@exemplo.com" />
            {s.requireCpf && <Field label="CPF" value="529.982.247-25" />}
            {s.requirePhone && <Field label="WhatsApp/Celular" value="(11) 99999-8888" />}
          </div>
          <div className="flex flex-col gap-2">
            <Title text={s.deliveryTitle} step={2} />
            <span className="text-[11px]" style={{ color: accent }}>+ Novo endereço</span>
            <Option text="Avenida Paulista, 1000 - Bela Vista" selected />
            <div className="mt-1 text-[12px]">{s.deliveryMethodTitle}</div>
            <Option text="Correios - 4 a 9 dias úteis" selected trailing={s.freeShippingLabel} />
            <Option text="Entrega Expressa" trailing="R$ 40,00" />
          </div>
          <div className="flex flex-col gap-2">
            <Title text={s.paymentTitle} step={3} />
            <div className="rounded-lg border border-[#dedede] px-3 py-2 text-[12px]">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border border-[#bdbdbd]" />
                Cartão de crédito
              </div>
              {s.showCardBrands && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {brands.map((b) => (
                    <span key={b} className="rounded border border-[#dedede] px-1 text-[8px] font-bold uppercase">{b}</span>
                  ))}
                </div>
              )}
            </div>
            <Option text="Pix" />
            <Option text="Boleto" />
            {s.showCoupon && (
              <div className="flex gap-2">
                <div className="flex-1"><Field label="Código de desconto" value="" /></div>
                <button
                  type="button"
                  className="rounded-lg px-4 text-[12px] font-medium"
                  style={{ background: hex(s.couponBg, "#E8E8E8"), color: hex(s.couponText, "#555555") }}
                >
                  Aplicar
                </button>
              </div>
            )}
            <div
              className="mt-1 py-2.5 text-center text-[13px] font-semibold"
              style={{ background: c("buttonBg"), color: c("buttonText"), borderRadius: radius[s.buttonShape] }}
            >
              {s.payButtonLabel}
            </div>
            <div className="text-[10px] text-[#707070]">
              {s.termsText} <span className="underline" style={{ color: accent }}>{s.termsLabel}</span>.
            </div>
          </div>
        </div>
      </div>
    </Container>
  )
}
