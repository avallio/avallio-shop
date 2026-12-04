import {
  RULES_DEFAULTS,
  RULES_LIMITS,
  getRulesSettings,
  saveRulesFields,
  validateRules,
  type CartMode,
} from "../../lib/shared/rules"
import { useSettingsForm } from "../../lib/shared/use-settings-form"
import {
  CheckboxField,
  FormBar,
  LoadingSkeleton,
  NumberStepper,
  OptionGroup,
  Section,
} from "./fields"
import { CartLivePreview } from "./cart-live-preview"
import { EditorWithPreview } from "./page-layout"

// Só estes campos são gravados por esta tela; os outros são relidos do servidor no salvamento.
const CART_EDITOR_KEYS = ["cartMode", "freeShippingFrom", "showShippingCalcInCart", "maxItemsPerOrder"] as const

const cartModes: { value: CartMode; label: string }[] = [
  { value: "page", label: "Carrinho página" },
  { value: "drawer", label: "Carrinho drawer" },
  { value: "dropdown", label: "Dropdown" },
]

// Explica cada modelo: o que muda para o cliente e os prós e contras de usar.
const cartModeInfo: Record<CartMode, { title: string; difference: string; pros: string[]; cons: string[] }> = {
  page: {
    title: "Carrinho página",
    difference: "Depois de adicionar o produto, o cliente vai para a página do carrinho.",
    pros: ["Vê os itens com calma", "Frete e cupom aparecem em tela cheia", "Funciona igual no celular e no computador"],
    cons: ["Uma página a mais antes do pagamento", "Mais cliques até finalizar"],
  },
  drawer: {
    title: "Carrinho drawer",
    difference: "Abre a sacola lateral por cima da página, sem tirar o cliente do produto.",
    pros: ["O cliente continua navegando", "Menos trocas de página", "Visual moderno"],
    cons: ["Pouco espaço para cupom e frete", "Pode tirar o foco do pagamento"],
  },
  dropdown: {
    title: "Dropdown",
    difference: "Mostra um menu suspenso no topo, com os itens e um botão para finalizar.",
    pros: ["Discreto, não cobre a página", "Acesso rápido ao botão de finalizar"],
    cons: ["Pouco espaço para muitos itens", "Some quando o mouse sai, e fica fora do celular"],
  },
  checkout: {
    title: "Pular carrinho de compra",
    difference: "O botão de comprar leva o cliente direto ao checkout.",
    pros: ["Menos cliques até pagar", "Menos desistência da compra"],
    cons: ["O cliente não revisa a lista antes", "Frete e cupom só aparecem no checkout"],
  },
}

// Os ajustes do carrinho ficam no mesmo registro das Regras, então a vitrine continua lendo o mesmo lugar.
export const CartEditor = () => {
  const f = useSettingsForm(
    getRulesSettings,
    (draft) => saveRulesFields(draft, CART_EDITOR_KEYS),
    validateRules,
    RULES_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f
  const info = cartModeInfo[draft.cartMode]

  return (
    <EditorWithPreview preview={<CartLivePreview settings={draft} />}>
      <Section title="Escolha o modelo do carrinho">
        <CheckboxField
          label="Pular carrinho de compra (RECOMENDADO)"
          hint="Motivo: o cliente vai direto ao checkout, com menos cliques, e desiste menos da compra. Sem a etapa do carrinho, a sacola deixa de aparecer. Mesmo ajuste da tela Compra direta."
          checked={draft.cartMode === "checkout"}
          onChange={(v) => set("cartMode", v ? "checkout" : "page")}
        />
        <OptionGroup
          label="Depois de adicionar o produto, o cliente vai para:"
          value={draft.cartMode}
          options={cartModes}
          onChange={(v) => set("cartMode", v)}
        />
        <div className="bg-ui-bg-subtle flex flex-col gap-y-2 rounded-md p-4">
          <p className="txt-compact-small-plus">{info.title}</p>
          <p className="txt-small">{info.difference}</p>
          <div className="txt-small">
            <strong>Vantagens:</strong>
            <ul className="list-disc pl-5">
              {info.pros.map((pro) => (
                <li key={pro}>{pro}</li>
              ))}
            </ul>
          </div>
          <div className="txt-small">
            <strong>Desvantagens:</strong>
            <ul className="list-disc pl-5">
              {info.cons.map((con) => (
                <li key={con}>{con}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section title="Página do carrinho">
        <CheckboxField
          label="Mostrar o cálculo de frete no carrinho"
          checked={draft.showShippingCalcInCart}
          onChange={(v) => set("showShippingCalcInCart", v)}
        />
        <NumberStepper
          label="Barra de frete grátis a partir de"
          value={draft.freeShippingFrom}
          min={0}
          max={100000}
          unit="R$ (0 desliga a barra)"
          onChange={(v) => set("freeShippingFrom", v)}
          error={errors.freeShippingFrom}
        />
      </Section>

      <Section title="Itens">
        <NumberStepper
          label="Máximo de itens por pedido"
          value={draft.maxItemsPerOrder}
          min={RULES_LIMITS.itemsMin}
          max={RULES_LIMITS.itemsMax}
          unit="itens"
          onChange={(v) => set("maxItemsPerOrder", v)}
          error={errors.maxItemsPerOrder}
        />
      </Section>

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
