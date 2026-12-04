import { Button, Input, Text, clx } from "@medusajs/ui"
import { XMark } from "@medusajs/icons"
import { useState } from "react"

declare const __BACKEND_URL__: string | undefined
const base = typeof __BACKEND_URL__ === "string" ? __BACKEND_URL__ : ""
import {
  CHECKOUT_DEFAULTS,
  CSS_MAX,
  LOGO_MAX_BYTES,
  BANNER_MAX_BYTES,
  CHECKOUT_FONTS,
  TEXT_MAX,
  getCheckoutSettings,
  resetCheckoutColors,
  saveCheckoutSettings,
  validateCheckout,
  type ButtonShape,
  type CheckoutSettings,
} from "../../lib/checkout/settings"
import { useSettingsForm } from "../../lib/shared/use-settings-form"
import {
  CheckboxField,
  CodeEditor,
  ColorField,
  FieldGrid,
  FormBar,
  ImageUpload,
  HelpText,
  LoadingSkeleton,
  NumberStepper,
  ResetColorsButton,
  Section,
  SelectField,
  SubTitle,
  TextField,
  TextareaField,
} from "../shared/fields"
import { EditorWithPreview } from "../shared/page-layout"
import { CheckoutLivePreview } from "./live-preview"

const shapes: { value: ButtonShape; label: string; preview: string }[] = [
  { value: "rect", label: "Retangular", preview: "0px" },
  { value: "rounded", label: "Arredondado", preview: "8px" },
  { value: "pill", label: "Oval", preview: "999px" },
]

type TextKey = {
  [K in keyof CheckoutSettings]: CheckoutSettings[K] extends string ? K : never
}[keyof CheckoutSettings]
type BoolKey = {
  [K in keyof CheckoutSettings]: CheckoutSettings[K] extends boolean ? K : never
}[keyof CheckoutSettings]

type ProductHit = { id: string; title: string; variants?: { id: string; title?: string }[] }

/** Busca um produto da loja pelo nome e escolhe a variante que vai na oferta. */
const OrderBumpProductPicker = ({
  variantId,
  productTitle,
  onPick,
  error,
}: {
  variantId: string
  productTitle: string
  onPick: (variantId: string, title: string) => void
  error?: string
}) => {
  const [q, setQ] = useState("")
  const [hits, setHits] = useState<ProductHit[]>([])
  const [loading, setLoading] = useState(false)
  const [chosen, setChosen] = useState<ProductHit | null>(null)

  const search = async () => {
    setLoading(true)
    try {
      const url = `${base}/admin/products?limit=8&fields=id,title,variants.id,variants.title&q=${encodeURIComponent(q.trim())}`
      const res = await fetch(url, { credentials: "include" })
      const data = (await res.json()) as { products?: ProductHit[] }
      setHits(data.products ?? [])
    } catch {
      setHits([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-3">
      <Text size="small" weight="plus">Produto da oferta</Text>
      <div className="flex gap-x-2">
        <Input
          placeholder="Buscar produto pelo nome"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") search()
          }}
        />
        <Button variant="secondary" size="small" onClick={search} isLoading={loading}>Buscar</Button>
      </div>
      {hits.length > 0 && (
        <ul className="flex flex-col gap-y-1">
          {hits.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  setChosen(p)
                  const first = p.variants?.[0]
                  if (first) onPick(first.id, p.title)
                }}
                className={clx(
                  "flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-small",
                  chosen?.id === p.id ? "border-ui-border-interactive bg-ui-bg-interactive-hover" : "border-ui-border-base"
                )}
              >
                <span>{p.title}</span>
                <span className="text-ui-fg-subtle">{p.variants?.length ?? 0} variante(s)</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {chosen && (chosen.variants?.length ?? 0) > 1 && (
        <div className="flex flex-col gap-y-2">
          <Text size="small" className="text-ui-fg-subtle">Variante</Text>
          <div className="flex flex-wrap gap-2">
            {chosen.variants?.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onPick(v.id, chosen.title)}
                className={clx(
                  "rounded-full border px-3 py-1 text-small",
                  variantId === v.id ? "border-ui-border-interactive bg-ui-bg-interactive-hover" : "border-ui-border-base"
                )}
              >
                {v.title || "Padrão"}
              </button>
            ))}
          </div>
        </div>
      )}
      {variantId ? (
        <Text size="small">Oferta: <strong>{productTitle || "Produto escolhido"}</strong></Text>
      ) : (
        <Text size="small" className="text-ui-fg-subtle">Nenhum produto escolhido ainda.</Text>
      )}
      {error && <HelpText>{error}</HelpText>}
    </div>
  )
}

/** Produtos que, quando estão no carrinho, mostram a oferta (escopo "só com produtos escolhidos"). */
const OrderBumpTriggerPicker = ({
  value,
  onChange,
  error,
}: {
  value: { id: string; title: string }[]
  onChange: (v: { id: string; title: string }[]) => void
  error?: string
}) => {
  const [q, setQ] = useState("")
  const [hits, setHits] = useState<ProductHit[]>([])
  const [loading, setLoading] = useState(false)

  const search = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${base}/admin/products?limit=8&fields=id,title&q=${encodeURIComponent(q.trim())}`, { credentials: "include" })
      const data = (await res.json()) as { products?: ProductHit[] }
      setHits(data.products ?? [])
    } catch {
      setHits([])
    } finally {
      setLoading(false)
    }
  }

  const has = (id: string) => value.some((v) => v.id === id)

  return (
    <div className="flex flex-col gap-y-3">
      <Text size="small" weight="plus">Produtos que mostram a oferta</Text>
      <div className="flex gap-x-2">
        <Input placeholder="Buscar produto pelo nome" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") search() }} />
        <Button variant="secondary" size="small" onClick={search} isLoading={loading}>Buscar</Button>
      </div>
      {hits.length > 0 && (
        <ul className="flex flex-col gap-y-1">
          {hits.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onChange(has(p.id) ? value.filter((v) => v.id !== p.id) : [...value, { id: p.id, title: p.title }])}
                className={clx("flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-small", has(p.id) ? "border-ui-border-interactive bg-ui-bg-interactive-hover" : "border-ui-border-base")}
              >
                <span>{p.title}</span>
                <span className="text-ui-fg-subtle">{has(p.id) ? "Selecionado" : "Adicionar"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((v) => (
            <span key={v.id} className="bg-ui-bg-subtle flex items-center gap-x-1 rounded-full px-3 py-1 text-small">
              {v.title}
              <button type="button" aria-label="Remover produto" onClick={() => onChange(value.filter((x) => x.id !== v.id))}>
                <XMark />
              </button>
            </span>
          ))}
        </div>
      )}
      {error && <HelpText>{error}</HelpText>}
    </div>
  )
}

/** Posição do logo com miniaturas: o quadro mostra onde a logo aparece no cabeçalho. */
const LogoPositionGroup = ({
  value,
  onChange,
  logoDataUrl,
  storeName,
}: {
  value: "left" | "center" | "right"
  onChange: (v: "left" | "center" | "right") => void
  logoDataUrl: string | null
  storeName: string
}) => (
  <div role="radiogroup" aria-label="Posição do logo" className="flex flex-col gap-y-2">
    <span className="txt-compact-small-plus">Posição do logo</span>
    <div className="grid grid-cols-3 gap-2">
      {(
        [
          ["left", "Esquerda", "justify-start"],
          ["center", "Centro", "justify-center"],
          ["right", "Direita", "justify-end"],
        ] as const
      ).map(([v, label, align]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={clx(
            "flex flex-col items-center gap-y-3 rounded-md p-3 text-small outline-none focus-visible:shadow-borders-focus",
            value === v ? "shadow-borders-interactive-with-active bg-ui-bg-base font-medium" : "shadow-borders-base bg-ui-bg-component"
          )}
        >
          <span className={clx("flex h-12 w-full items-center rounded-md border border-ui-border-base bg-white px-3", align)}>
            {logoDataUrl ? (
              <img src={logoDataUrl} alt="" className="h-4 w-auto max-w-[64px] object-contain" />
            ) : (
              <span className="truncate text-[10px] font-medium text-[#111111]">{storeName || "Nome da loja"}</span>
            )}
          </span>
          {label}
        </button>
      ))}
    </div>
  </div>
)

/** Escolha de formato (quadrado, arredondado, redondo ou personalizado em px) com miniaturas. */
const ShapeGroup = ({
  label,
  value,
  radius,
  onChange,
  onRadius,
  error,
  kind,
  buttonBg,
  buttonText,
}: {
  label: string
  value: "rect" | "rounded" | "pill" | "custom"
  radius: number
  onChange: (v: "rect" | "rounded" | "pill" | "custom") => void
  onRadius: (v: number) => void
  error?: string
  kind: "field" | "button"
  buttonBg?: string
  buttonText?: string
}) => {
  const options: { value: "rect" | "rounded" | "pill" | "custom"; label: string; css: string }[] = [
    { value: "rect", label: "Quadrado", css: "0px" },
    { value: "rounded", label: "Arredondado", css: "8px" },
    { value: "pill", label: "Redondo", css: "999px" },
    { value: "custom", label: "Personalizado", css: `${radius}px` },
  ]
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-y-2">
      <span className="txt-compact-small-plus">{label}</span>
      <div className="grid grid-cols-4 gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={clx(
              "txt-compact-small flex min-w-0 flex-col items-center gap-y-3 rounded-md p-3 outline-none focus-visible:shadow-borders-focus",
              value === o.value ? "shadow-borders-interactive-with-active bg-ui-bg-base font-medium" : "shadow-borders-base bg-ui-bg-component hover:bg-ui-bg-component-hover"
            )}
          >
            {kind === "button" ? (
              <span
                aria-hidden
                className="flex h-7 w-20 items-center justify-center text-[9px] font-semibold"
                style={{ background: buttonBg, color: buttonText, borderRadius: o.css }}
              >
                Continuar
              </span>
            ) : (
              <span
                aria-hidden
                className="block h-7 w-20 border-2 border-[#111111] bg-white"
                style={{ borderRadius: o.css }}
              />
            )}
            {o.label}
          </button>
        ))}
      </div>
      {value === "custom" && (
        <NumberStepper label={kind === "field" ? "Arredondamento dos campos" : "Arredondamento dos botões"} value={radius} onChange={onRadius} min={0} max={40} unit="px" error={error} />
      )}
    </div>
  )
}

type BorderStyle = "dashed" | "solid" | "none" | "shadow"

/** Escolha do estilo de borda com uma miniatura de cada um, para ver antes de clicar. */
const BorderStyleGroup = ({ value, onChange }: { value: BorderStyle; onChange: (v: BorderStyle) => void }) => {
  const options: { value: BorderStyle; label: string; box: React.CSSProperties }[] = [
    { value: "dashed", label: "Linha pontilhada", box: { border: "2px dashed #111111" } },
    { value: "solid", label: "Linha contínua", box: { border: "2px solid #111111" } },
    { value: "none", label: "Sem linha", box: { border: "none" } },
    { value: "shadow", label: "Somente sombra", box: { border: "none", boxShadow: "0 6px 14px -6px rgba(0,0,0,0.4)" } },
  ]
  return (
    <div role="radiogroup" aria-label="Estilo da borda" className="flex flex-col gap-y-2">
      <span className="txt-compact-small-plus">Estilo da borda</span>
      <div className="grid grid-cols-4 gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={clx(
              "txt-compact-small flex min-w-0 flex-col items-center gap-y-3 rounded-md p-3 outline-none focus-visible:shadow-borders-focus",
              value === o.value
                ? "shadow-borders-interactive-with-active bg-ui-bg-base font-medium"
                : "shadow-borders-base bg-ui-bg-component hover:bg-ui-bg-component-hover"
            )}
          >
            <span aria-hidden className="block h-8 w-24 rounded-md bg-white" style={o.box} />
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Variáveis do checkout que podem ser sobrescritas no CSS personalizado. */
const CSS_VARIABLES: { name: string; label: string; value: (d: CheckoutSettings) => string }[] = [
  { name: "--btn1-bg", label: "Fundo do botão", value: (d) => d.buttonBg },
  { name: "--btn1-text", label: "Texto do botão", value: (d) => d.buttonText },
  { name: "--title-color", label: "Cor dos títulos", value: (d) => d.titleColor },
  { name: "--checkout-accent", label: "Destaque", value: (d) => d.accentColor },
  { name: "--checkout-accent-soft", label: "Fundo da opção marcada", value: (d) => d.accentSoftColor },
  { name: "--checkout-summary-bg", label: "Fundo do resumo", value: (d) => d.summaryBg },
  { name: "--title-font", label: "Fonte dos títulos", value: (d) => `"${d.titleFont}"` },
  { name: "--text-font", label: "Fonte dos textos", value: (d) => `"${d.textFont}"` },
  { name: "--field-radius", label: "Arredondamento dos campos", value: (d) => `${d.fieldRadius}px` },
  { name: "--default-radius", label: "Arredondamento dos botões", value: (d) => `${d.buttonRadius}px` },
]

export type CheckoutArea = "cabecalho" | "aparencia" | "formulario" | "orderbump" | "cartao" | "rodape" | "resumo" | "configuracoes"

const Show = ({ when, children }: { when: boolean; children: React.ReactNode }) => (when ? <>{children}</> : null)

export const CheckoutEditor = ({ area }: { area: CheckoutArea }) => {
  const f = useSettingsForm(
    getCheckoutSettings,
    saveCheckoutSettings,
    validateCheckout,
    CHECKOUT_DEFAULTS
  )

  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f

  const color = (k: TextKey, label: string) => (
    <ColorField label={label} value={draft[k]} onChange={(v) => set(k, v)} error={errors[k]} />
  )
  const text = (k: TextKey, label: string, max = TEXT_MAX) => (
    <TextField label={label} value={draft[k]} onChange={(v) => set(k, v)} error={errors[k]} max={max} />
  )
  const check = (k: BoolKey, label: string, hint?: string) => (
    <CheckboxField label={label} checked={draft[k]} onChange={(v) => set(k, v)} hint={hint} />
  )

  return (
    <EditorWithPreview preview={<CheckoutLivePreview settings={area === "orderbump" ? { ...draft, orderBumpEnabled: true } : draft} />}>
      <Show when={area === "aparencia"}><Section
        title="Cores"
        action={<ResetColorsButton onClick={() => f.setDraft(resetCheckoutColors(draft))} />}
      >
        <HelpText>
          O padrão segue o tema da loja: títulos e botão em preto, destaques em preto e fundos em cinza claro.
        </HelpText>
        <SubTitle>Textos e destaques</SubTitle>
        <FieldGrid>
          {color("titleColor", "Cor dos títulos")}
          {color("accentColor", "Cor de destaque (links e opções marcadas)")}
          {color("accentSoftColor", "Fundo da opção marcada")}
          {color("summaryBg", "Fundo do resumo do pedido")}
        </FieldGrid>
        <SubTitle>Cupom de desconto</SubTitle>
        <FieldGrid>
          {color("couponBg", "Cor do botão Aplicar")}
          {color("couponText", "Cor do texto do botão")}
        </FieldGrid>
        <SubTitle>Resumo do pedido</SubTitle>
        <FieldGrid>
          {color("summaryText", "Cor do texto do resumo")}
          {color("totalColor", "Cor do preço final")}
          {color("discountColor", "Cor do preço com desconto")}
        </FieldGrid>
        <SubTitle>Formulários</SubTitle>
        <FieldGrid>{color("fieldBg", "Cor de fundo dos campos")}</FieldGrid>

        <SubTitle>Botão "Pagar agora"</SubTitle>
        <FieldGrid>
          {color("buttonBg", "Cor do botão")}
          {color("buttonText", "Cor do texto")}
        </FieldGrid>
      </Section></Show>

      <Show when={area === "aparencia"}><Section title="Tipografia">
        <FieldGrid>
          <SelectField
            label="Fonte dos títulos"
            value={draft.titleFont}
            options={CHECKOUT_FONTS.map((f) => ({ value: f, label: f }))}
            onChange={(v) => set("titleFont", v)}
          />
          <SelectField
            label="Fonte dos textos"
            value={draft.textFont}
            options={CHECKOUT_FONTS.map((f) => ({ value: f, label: f }))}
            onChange={(v) => set("textFont", v)}
          />
        </FieldGrid>
        {check("titleUppercase", "Títulos em letras maiúsculas")}
        {check("buttonUppercase", "Botões em letras maiúsculas")}
        <HelpText>Só fontes abertas. Se a fonte não estiver instalada no aparelho do cliente, entra uma fonte do sistema.</HelpText>
      </Section></Show>

      <Show when={area === "formulario"}><Section title="Padrões visuais">
        <ShapeGroup label="Formato dos campos" value={draft.fieldShape} radius={draft.fieldRadius} onChange={(v) => set("fieldShape", v)} onRadius={(v) => set("fieldRadius", v)} error={errors.fieldRadius} kind="field" />
        <ShapeGroup label="Formato dos botões" value={draft.buttonShape} radius={draft.buttonRadius} onChange={(v) => set("buttonShape", v)} onRadius={(v) => set("buttonRadius", v)} error={errors.buttonRadius} kind="button" buttonBg={draft.buttonBg} buttonText={draft.buttonText} />
        {text("payButtonLabel", "Texto do botão de compra", 60)}
        {check("showPriceOnButton", "Mostrar o preço no botão de compra", "Ex.: Pagar R$ 350,00")}
      </Section></Show>

      <Show when={area === "formulario"}><Section title="Seções">
        {check("showStepCounter", 'Mostrar contador "1 de 3" ao lado dos títulos')}
        <FieldGrid>
          {text("identificationTitle", "Título da seção 1")}
          {text("deliveryTitle", "Título da seção 2")}
          {text("paymentTitle", "Título da seção 3")}
        </FieldGrid>
      </Section></Show>

      <Show when={area === "formulario"}><Section title="Identificação">
        {check("requireCpf", "Pedir CPF", "Validado pelos dígitos verificadores e gravado no pedido.")}
        {check("requirePhone", "Pedir WhatsApp/Celular")}
      </Section></Show>

      <Show when={area === "formulario"}><Section title="Entrega">
        {check("cepLookup", "Preencher endereço pelo CEP", "Busca rua, bairro, cidade e estado no ViaCEP.")}
        <FieldGrid>
          {text("deliveryMethodTitle", "Texto acima das formas de entrega")}
          {text("freeShippingLabel", "Rótulo do frete sem custo")}
        </FieldGrid>
      </Section></Show>

      <Show when={area === "formulario"}><Section title="Pagamento">
        {check("showCardBrands", "Mostrar bandeiras na opção Cartão de crédito")}
        <FieldGrid>
          {text("cardBrands", "Bandeiras (separadas por vírgula)")}
        </FieldGrid>
        <TextareaField
          label="Aviso do pagamento manual"
          value={draft.manualPaymentNote}
          onChange={(v) => set("manualPaymentNote", v)}
          max={300}
          error={errors.manualPaymentNote}
          optional
        />
        <Text size="small" className="text-ui-fg-subtle">
          Cartão, Pix e Boleto aparecem conforme os provedores de pagamento ligados na região.
        </Text>
      </Section></Show>

      <Show when={area === "rodape"}><Section title="Rodapé e termos">
        {check("showTerms", "Mostrar texto e link dos termos abaixo do botão de pagar")}
        <FieldGrid>
          {text("termsText", "Texto antes do link")}
          {text("termsLabel", "Texto do link")}
          {text("termsUrl", "Endereço do link")}
        </FieldGrid>
      </Section></Show>

      <Show when={area === "configuracoes"}>
        <Section title="Order bump: produto e exibição">
          <OrderBumpProductPicker
            variantId={draft.orderBumpVariantId}
            productTitle={draft.orderBumpProductTitle}
            onPick={(v, t) => {
              set("orderBumpVariantId", v)
              set("orderBumpProductTitle", t)
            }}
            error={errors.orderBumpVariantId}
          />
          <div className="flex flex-col gap-y-2">
            <span className="txt-compact-small-plus">Quando mostrar a oferta</span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["all", "Para todas as compras"],
                  ["product", "Só com produtos escolhidos"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={draft.orderBumpScope === value}
                  onClick={() => set("orderBumpScope", value)}
                  className={clx(
                    "rounded-md p-3 text-left text-small",
                    draft.orderBumpScope === value ? "shadow-borders-interactive-with-active bg-ui-bg-base font-medium" : "shadow-borders-base bg-ui-bg-component"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {draft.orderBumpScope === "product" && (
              <OrderBumpTriggerPicker
                value={draft.orderBumpTriggers}
                onChange={(v) => set("orderBumpTriggers", v)}
                error={errors.orderBumpTriggers}
              />
            )}
          </div>
        </Section>
      </Show>

      <Show when={area === "configuracoes"}><Section title="Modelo do checkout">
        <div role="radiogroup" aria-label="Modelo do checkout" className="grid grid-cols-2 gap-2">
          {(
            [
              ["page", "Uma página", "Todas as informações em uma tela só."],
              ["steps", "3 etapas", "Uma seção por vez, com Continuar e Voltar."],
            ] as const
          ).map(([v, label, desc]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={draft.checkoutModel === v}
              onClick={() => set("checkoutModel", v)}
              className={clx(
                "flex flex-col gap-y-1 rounded-md p-3 text-left outline-none focus-visible:shadow-borders-focus",
                draft.checkoutModel === v ? "shadow-borders-interactive-with-active bg-ui-bg-base" : "shadow-borders-base bg-ui-bg-component hover:bg-ui-bg-component-hover"
              )}
            >
              <span className="txt-compact-small-plus">{label}</span>
              <span className="txt-compact-small text-ui-fg-subtle">{desc}</span>
            </button>
          ))}
        </div>
      </Section><Section title="CSS personalizado">
        <CodeEditor
          label="CSS aplicado só na página de checkout"
          value={draft.customCss}
          onChange={(v) => set("customCss", v)}
          max={CSS_MAX}
          error={errors.customCss}
          placeholder={"#checkout-page h2 { letter-spacing: 0.02em; }"}
        />
        <div className="flex flex-col gap-y-2">
          <span className="txt-compact-small-plus">Variáveis editáveis</span>
          <HelpText>Clique em Inserir para colocar a variável no CSS acima. Ela passa a valer com prioridade sobre as configurações.</HelpText>
          <ul className="flex flex-col divide-y rounded-md border border-ui-border-base">
            {CSS_VARIABLES.map((v) => (
              <li key={v.name} className="flex items-center justify-between gap-3 px-3 py-2">
                <div className="flex min-w-0 flex-col">
                  <span className="font-mono text-small">{v.name}</span>
                  <span className="text-small text-ui-fg-subtle">{v.label}: {v.value(draft)}</span>
                </div>
                <Button
                  size="small"
                  variant="secondary"
                  onClick={() =>
                    set("customCss", `${draft.customCss.trimEnd()}${draft.customCss.trim() ? "\n" : ""}#checkout-page { ${v.name}: ${v.value(draft)} !important; }`)
                  }
                >
                  Inserir
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </Section></Show>

      <Show when={area === "rodape"}>
        <Section title="Rodapé">
          <FieldGrid>
            {color("footerBg", "Cor de fundo")}
            {color("footerText", "Cor do texto")}
          </FieldGrid>
          {check("showSecuritySeal", "Mostrar texto de segurança")}
          {text("securityText", "Texto de segurança", 60)}
          {check("showPaymentIcons", "Mostrar formas de pagamento")}
          {text("paymentsText", "Texto das formas de pagamento", 120)}
          {check("showTaxId", "Mostrar CNPJ no rodapé", "Aparece ao lado do endereço, com os dados da aba Dados da loja.")}
          {check("showAddress", "Mostrar endereço no rodapé", "Aparece ao lado do CNPJ, com os dados da aba Dados da loja.")}
          <FieldGrid>
            {text("supportPhone", "Telefone (opcional)", 30)}
            {text("supportEmail", "E-mail (opcional)", 120)}
          </FieldGrid>
        </Section>
      </Show>

      <Show when={area === "orderbump"}>
        <Section title="Order bump">
          {check("orderBumpEnabled", "Ativar oferta no checkout", "Uma caixa de marcar que adiciona um produto ao pedido com um clique.")}
          {text("orderBumpTitle", "Título da oferta")}
          {text("orderBumpText", "Texto da oferta")}
          {text("orderBumpLabel", "Texto da caixa de marcar")}
          <div className="flex flex-col gap-y-3">
            <span className="txt-compact-small-plus">Etiqueta e borda do cartão</span>
            {text("bumpBadgeText", "Texto da etiqueta", 60)}
            <BorderStyleGroup value={draft.bumpBorderStyle} onChange={(v) => set("bumpBorderStyle", v)} />
          </div>
        </Section>
        <Section title="Cores do order bump">
          <FieldGrid>
            {color("bumpBg", "Cor de fundo da oferta")}
            {color("bumpBorder", "Cor da borda")}
            {color("bumpTitleColor", "Cor do título")}
          </FieldGrid>
          <FieldGrid>{color("bumpButtonBg", "Cor do botão")}{color("bumpButtonText", "Cor do texto do botão")}</FieldGrid>
        </Section>
      </Show>

      <Show when={area === "cabecalho"}><Section title="Banner de aviso">
        {check("bannerEnabled", "Mostrar banner no topo do checkout", "Uma faixa de aviso acima do cabeçalho, como frete grátis ou cupom.")}
        {text("bannerText", "Texto do banner")}
        <FieldGrid>
          {color("bannerBg", "Cor de fundo")}
          {color("bannerTextColor", "Cor do texto")}
        </FieldGrid>
      </Section></Show>

      <Show when={area === "cabecalho"}><Section title="Cabeçalho">
        <ImageUpload
          label="Logo da loja"
          value={draft.logoDataUrl}
          onChange={(v) => set("logoDataUrl", v)}
          maxBytes={LOGO_MAX_BYTES}
          hint="Use uma imagem .png ou .jpg de até 500 KB. Sem logo, aparece o nome da loja."
        />
        {errors.logoDataUrl && <HelpText>{errors.logoDataUrl}</HelpText>}
        <ImageUpload
          label="Banner personalizado"
          value={draft.headerBannerDataUrl}
          onChange={(v) => set("headerBannerDataUrl", v)}
          maxBytes={BANNER_MAX_BYTES}
          hint="Aparece inteiro, sem cortes. Tamanho ideal: 1600 × 400 px (proporção 4:1). .png ou .jpg de até 1 MB."
        />
        {errors.headerBannerDataUrl && <HelpText>{errors.headerBannerDataUrl}</HelpText>}
        <LogoPositionGroup
          value={draft.logoPosition}
          onChange={(v) => set("logoPosition", v)}
          logoDataUrl={draft.logoDataUrl}
          storeName={draft.storeName}
        />
        {check("showCartIcon", "Mostrar ícone do carrinho", "Leva o cliente de volta ao carrinho.")}
        {check("hideHeader", "Ocultar cabeçalho", "Esconde o logo e o nome da loja no topo do checkout.")}
      </Section></Show>

      <Show when={area === "cabecalho"}><Section title="Cronômetro de escassez">
        {check("timerEnabled", "Mostrar cronômetro", "Conta regressiva que começa na primeira visita. Ao zerar, reinicia.")}
        <FieldGrid>
          <NumberStepper
            label="Duração (minutos)"
            value={draft.timerMinutes}
            onChange={(v) => set("timerMinutes", v)}
            min={1}
            max={120}
            unit="min"
            error={errors.timerMinutes}
          />
          {text("timerText", "Texto antes do tempo")}
        </FieldGrid>
        <FieldGrid>
          {color("timerBg", "Cor de fundo")}
          {color("timerTextColor", "Cor do texto")}
        </FieldGrid>
      </Section></Show>

      <Show when={area === "cabecalho"}><Section title="Resumo do pedido">
        {check("showCoupon", "Mostrar campo de cupom")}
        {check("showSavings", 'Mostrar linha "Economia total" quando houver desconto')}
        {check("summaryOpen", "Mostrar resumo aberto no celular", "Se marcado, o resumo já aparece expandido ao abrir o checkout.")}
      </Section></Show>

      <FormBar
        dirty={f.dirty}
        saving={f.saving}
        hasErrors={f.hasErrors}
        onCancel={f.cancel}
        onSave={f.doSave}
      />
    </EditorWithPreview>
  )
}
