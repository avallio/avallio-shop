import { ArrowRightMini, LockClosedSolid, ReceiptPercent } from "@medusajs/icons"
import { useEffect, useState, type ReactNode } from "react"
import {
  APPEARANCE_DEFAULTS,
  getAppearanceSettings,
  type AppearanceSettings,
} from "../../lib/checkout-2/appearance"
import {
  FOOTER_DEFAULTS,
  LEGAL_DEFAULTS,
  getFooterSettings,
  getLegalInfo,
  type FooterSettings,
  type LegalInfo,
} from "../../lib/checkout-2/footer"
import {
  HEADER_DEFAULTS,
  getHeaderSettings,
  type HeaderSettings,
} from "../../lib/checkout-2/header"
import { buttonRadius } from "../../lib/checkout-2/preview-html"
import {
  SUMMARY_DEFAULTS,
  getSummarySettings,
  type SummarySettings,
} from "../../lib/checkout-2/summary"
import { FooterPreview, HeaderPreview } from "./previews"

const UNIT_PRICE = 12.99
const money = (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`

const SimField = ({
  label,
  value,
  onChange,
  placeholder = "",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) => (
  <label className="block text-sm">
    <span className="text-xs text-gray-500">{label}</span>
    <input
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 h-10 w-full rounded border border-gray-300 bg-white px-3 text-sm text-gray-900"
    />
  </label>
)

/**
 * Checkout de teste: só para visualizar. Nenhum pedido é criado, nenhum dado sai do navegador.
 * Representa a página do cliente, então usa cores fixas e não acompanha o tema do painel.
 */
export const CheckoutSimulator = () => {
  const [header, setHeader] = useState<HeaderSettings>(HEADER_DEFAULTS)
  const [footer, setFooter] = useState<FooterSettings>(FOOTER_DEFAULTS)
  const [legal, setLegal] = useState<LegalInfo>(LEGAL_DEFAULTS)
  const [summary, setSummary] = useState<SummarySettings>(SUMMARY_DEFAULTS)
  const [look, setLook] = useState<AppearanceSettings>(APPEARANCE_DEFAULTS)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [ident, setIdent] = useState({
    name: "",
    email: "",
    cpf: "",
    whatsapp: "",
  })
  const [addr, setAddr] = useState({
    cep: "",
    street: "",
    number: "",
    district: "",
    city: "",
    state: "",
  })
  const [pay, setPay] = useState<"card" | "pix" | "boleto">("card")
  const [qty, setQty] = useState(1)
  const [couponOpen, setCouponOpen] = useState(false)
  const [coupon, setCoupon] = useState("")
  const [couponStatus, setCouponStatus] = useState<"ok" | "invalid" | null>(null)

  useEffect(() => {
    // readStore já avisou; o simulador segue com os padrões.
    const ignore = () => {}
    getHeaderSettings().then(setHeader).catch(ignore)
    getFooterSettings().then(setFooter).catch(ignore)
    getLegalInfo().then(setLegal).catch(ignore)
    getSummarySettings().then(setSummary).catch(ignore)
    getAppearanceSettings().then(setLook).catch(ignore)
  }, [])

  const btn = {
    background: look.primaryBg,
    color: look.primaryText,
    borderRadius: buttonRadius(look.buttonShape),
    textTransform: look.buttonUppercase ? "uppercase" : "none",
  } as const
  const btnOff = { ...btn, opacity: 0.45, cursor: "not-allowed" } as const
  const title = {
    color: look.titleColor,
    textTransform: look.titleUppercase ? "uppercase" : "none",
  } as const

  const identOk =
    ident.name.trim() &&
    /\S+@\S+\.\S+/.test(ident.email) &&
    ident.cpf.replace(/\D/g, "").length === 11 &&
    ident.whatsapp.replace(/\D/g, "").length >= 10
  const addrOk =
    addr.cep.replace(/\D/g, "").length === 8 &&
    addr.street &&
    addr.number &&
    addr.city &&
    addr.state

  const discount = couponStatus === "ok" ? 0.1 : 0
  const total = UNIT_PRICE * qty * (1 - discount)

  const card = (n: 1 | 2 | 3, name: string, children: ReactNode) => {
    const active = step === n
    const locked = n > step
    return (
      <section
        className={`rounded border bg-white p-5 ${active ? "border-gray-700 shadow" : "border-gray-200"} ${locked ? "opacity-50" : ""}`}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold" style={title}>
            {name}
          </h2>
          <span className="text-xs text-gray-400">{n} de 3</span>
        </div>
        {locked ? (
          <p className="mt-2 text-sm text-gray-500">
            {n === 2
              ? "Preencha suas informações pessoais para continuar"
              : "Preencha suas informações de entrega para continuar"}
          </p>
        ) : (
          <div className="mt-4">{children}</div>
        )}
      </section>
    )
  }

  return (
    <div
      className="border-ui-border-base overflow-hidden rounded-lg border text-gray-900"
      style={{ background: "#f4f4f4", fontFamily: "Inter, sans-serif" }}
    >
      <HeaderPreview s={header} storeName={legal.storeName || "Sua loja"} />

      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 md:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {card(
            1,
            "Identificação",
            <div className="space-y-3">
              <SimField
                label="Nome completo"
                value={ident.name}
                onChange={(v) => setIdent({ ...ident, name: v })}
              />
              <SimField
                label="E-mail"
                value={ident.email}
                onChange={(v) => setIdent({ ...ident, email: v })}
              />
              <SimField
                label="CPF"
                value={ident.cpf}
                onChange={(v) => setIdent({ ...ident, cpf: v })}
                placeholder="000.000.000-00"
              />
              <SimField
                label="WhatsApp/Celular"
                value={ident.whatsapp}
                onChange={(v) => setIdent({ ...ident, whatsapp: v })}
                placeholder="(00) 00000-0000"
              />
              <button
                type="button"
                disabled={!identOk}
                onClick={() => setStep(2)}
                style={identOk ? btn : btnOff}
                className="flex h-11 w-full items-center justify-center gap-2 text-sm font-semibold"
              >
                Ir para Entrega <ArrowRightMini aria-hidden />
              </button>
              <p className="text-center text-xs text-gray-500">
                Ao prosseguir com a compra, você concorda com as{" "}
                <span className="underline">Políticas de Privacidade</span>
              </p>
            </div>
          )}

          {card(
            2,
            "Entrega",
            <div className="space-y-3">
              <SimField
                label="CEP"
                value={addr.cep}
                onChange={(v) => setAddr({ ...addr, cep: v })}
                placeholder="00000-000"
              />
              <SimField
                label="Rua"
                value={addr.street}
                onChange={(v) => setAddr({ ...addr, street: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <SimField
                  label="Número"
                  value={addr.number}
                  onChange={(v) => setAddr({ ...addr, number: v })}
                />
                <SimField
                  label="Bairro"
                  value={addr.district}
                  onChange={(v) => setAddr({ ...addr, district: v })}
                />
              </div>
              <div className="grid grid-cols-[1fr_80px] gap-3">
                <SimField
                  label="Cidade"
                  value={addr.city}
                  onChange={(v) => setAddr({ ...addr, city: v })}
                />
                <SimField
                  label="UF"
                  value={addr.state}
                  onChange={(v) =>
                    setAddr({ ...addr, state: v.toUpperCase().slice(0, 2) })
                  }
                />
              </div>
              <button
                type="button"
                disabled={!addrOk}
                onClick={() => setStep(3)}
                style={addrOk ? btn : btnOff}
                className="flex h-11 w-full items-center justify-center gap-2 text-sm font-semibold"
              >
                Ir para Pagamento <ArrowRightMini aria-hidden />
              </button>
              <p className="text-xs text-gray-500">
                Simulação: o frete não é calculado.
              </p>
            </div>
          )}

          {card(
            3,
            "Pagamento",
            <div className="space-y-3">
              {(["card", "pix", "boleto"] as const).map((m) => (
                <label
                  key={m}
                  className="flex cursor-pointer items-center gap-3 rounded border border-gray-200 p-3 text-sm"
                >
                  <input
                    type="radio"
                    name="pay"
                    checked={pay === m}
                    onChange={() => setPay(m)}
                  />
                  {m === "card"
                    ? "Cartão de crédito"
                    : m === "pix"
                      ? "Pix"
                      : "Boleto bancário"}
                </label>
              ))}
              <button
                type="button"
                style={btn}
                className="flex h-11 w-full items-center justify-center gap-2 text-sm font-semibold"
              >
                <LockClosedSolid aria-hidden /> Finalizar compra
              </button>
              <p className="text-xs text-gray-500">
                Simulação: nenhum pedido é criado e nenhum pagamento é feito.
              </p>
            </div>
          )}
        </div>

        <aside className="self-start rounded border border-gray-200 bg-white p-5">
          <h2 className="text-base font-semibold" style={title}>
            Resumo da compra
          </h2>

          {summary.showCoupon && (
            <div className="mt-4">
              {!couponOpen ? (
                <button
                  type="button"
                  onClick={() => setCouponOpen(true)}
                  className="flex items-center gap-2 text-sm underline"
                >
                  <ReceiptPercent aria-hidden /> Inserir cupom de desconto
                </button>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Cupom"
                    className="h-9 min-w-0 flex-1 rounded border border-gray-300 bg-white px-2 text-sm text-gray-900"
                  />
                  <button
                    type="button"
                    style={btn}
                    className="h-9 px-3 text-sm"
                    onClick={() =>
                      setCouponStatus(
                        coupon.trim().toUpperCase() === "TESTE10"
                          ? "ok"
                          : "invalid"
                      )
                    }
                  >
                    Aplicar
                  </button>
                </div>
              )}
              {couponStatus === "ok" && (
                <p className="mt-2 text-xs text-green-700">
                  Cupom de teste aplicado (10%).
                </p>
              )}
              {couponStatus === "invalid" && (
                <p className="mt-2 text-xs text-red-700">
                  Simulação: use TESTE10 para ver o desconto.
                </p>
              )}
            </div>
          )}

          <div className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Produtos ({qty})</span>
              <span>{money(UNIT_PRICE * qty)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Desconto</span>
                <span>-{money(UNIT_PRICE * qty * discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold" style={title}>
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
          </div>

          <div className="mt-5 flex gap-3 border-t border-gray-200 pt-4">
            <div className="h-14 w-14 shrink-0 rounded bg-gray-200" aria-hidden />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">Produto de exemplo</p>
              {summary.allowQtyChange ? (
                <div className="mt-1 inline-flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    className="h-6 w-6 rounded border border-gray-300"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    aria-label="Diminuir quantidade"
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    className="h-6 w-6 rounded border border-gray-300"
                    onClick={() => setQty(qty + 1)}
                    aria-label="Aumentar quantidade"
                  >
                    +
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-500">Qtd.: {qty}</p>
              )}
              <p className="mt-1 text-xs">{money(UNIT_PRICE)}</p>
            </div>
          </div>

          {summary.showOrderNote && (
            <textarea
              rows={2}
              placeholder="Observação da compra"
              className="mt-4 w-full rounded border border-gray-300 bg-white p-2 text-sm text-gray-900"
            />
          )}
        </aside>
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-10">
        <FooterPreview s={footer} legal={legal} />
      </div>
    </div>
  )
}
