import {
  RULES_DEFAULTS,
  RULES_LIMITS,
  getRulesSettings,
  saveRulesSettings,
  validateRules,
  type AllowedBuyers,
  type PreferredPayment,
  type RulesSettings,
} from "../../lib/checkout-2/rules"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  CheckboxField,
  FormBar,
  LoadingSkeleton,
  NumberStepper,
  Section,
  SelectField,
  TextareaField,
} from "./fields"
import { EditorColumn } from "./page-layout"

type BoolKey = {
  [K in keyof RulesSettings]: RulesSettings[K] extends boolean ? K : never
}[keyof RulesSettings]

const buyers: { value: AllowedBuyers; label: string }[] = [
  { value: "all", label: "Pessoas e empresas" },
  { value: "individuals", label: "Só pessoas (CPF)" },
  { value: "companies", label: "Só empresas (CNPJ)" },
]

const payments: { value: PreferredPayment; label: string }[] = [
  { value: "none", label: "Nenhum" },
  { value: "pix", label: "Pix" },
  { value: "card", label: "Cartão de crédito" },
  { value: "boleto", label: "Boleto" },
]

const groups: {
  title: string
  items: { key: BoolKey; label: string; hint?: string }[]
}[] = [
  {
    title: "Geral",
    items: [
      { key: "sequentialOrders", label: "Numerar os pedidos em sequência" },
      {
        key: "autoSelectFirstAddress",
        label: "Selecionar o primeiro endereço automaticamente",
      },
      { key: "alwaysAskAddress", label: "Sempre pedir o endereço do cliente" },
      { key: "askBirthDate", label: "Pedir a data de nascimento do cliente" },
      {
        key: "autoSelectMaxInstallment",
        label: "Selecionar o maior número de parcelas automaticamente",
      },
      {
        key: "showInstallmentInterest",
        label: "Mostrar os juros do parcelamento",
      },
      {
        key: "singleOrderBump",
        label: "Permitir escolher só 1 oferta de order bump",
      },
    ],
  },
  {
    title: "Frete",
    items: [
      { key: "showDeliveryTime", label: "Mostrar o prazo de entrega" },
      {
        key: "deliveryInDays",
        label: "Mostrar o prazo em dias",
        hint: 'Ligado: "Em até 2 dias". Desligado: uma data, como "Chega na terça".',
      },
      { key: "businessDays", label: "Contar o prazo em dias úteis" },
      {
        key: "showDeliveryDateOnThankYou",
        label:
          "Mostrar a previsão de entrega na página de obrigado e nos e-mails",
      },
      {
        key: "showOriginalFreeShipping",
        label: "Mostrar o preço original quando o frete for grátis",
      },
    ],
  },
  {
    title: "Página do carrinho",
    items: [
      {
        key: "showShippingCalcInCart",
        label: "Mostrar o cálculo de frete no carrinho",
      },
    ],
  },
  {
    title: "Upsell",
    items: [
      {
        key: "mergeUpsellOrders",
        label: "Unificar os pedidos de upsell no pedido original",
      },
    ],
  },
]

export const RulesEditor = () => {
  const f = useSettingsForm(
    getRulesSettings,
    saveRulesSettings,
    validateRules,
    RULES_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f

  return (
    <EditorColumn>
      {groups.map((group) => (
        <Section key={group.title} title={group.title}>
          {group.items.map((item) => (
            <CheckboxField
              key={item.key}
              label={item.label}
              hint={item.hint}
              checked={draft[item.key]}
              onChange={(v) => set(item.key, v)}
            />
          ))}
        </Section>
      ))}

      <Section title="Pedidos e pagamentos">
        <SelectField
          label="Permitir compras de"
          value={draft.allowedBuyers}
          options={buyers}
          onChange={(v) => set("allowedBuyers", v)}
        />
        <SelectField
          label="Forma de pagamento preferida"
          value={draft.preferredPayment}
          options={payments}
          onChange={(v) => set("preferredPayment", v)}
        />
        <NumberStepper
          label="Limite diário de pedidos no cartão por usuário (IP)"
          value={draft.dailyCardLimitPerIp}
          min={RULES_LIMITS.dailyMin}
          max={RULES_LIMITS.dailyMax}
          unit={`pedidos (mínimo ${RULES_LIMITS.dailyMin})`}
          onChange={(v) => set("dailyCardLimitPerIp", v)}
          error={errors.dailyCardLimitPerIp}
        />
        <NumberStepper
          label="Máximo de itens por pedido"
          value={draft.maxItemsPerOrder}
          min={RULES_LIMITS.itemsMin}
          max={RULES_LIMITS.itemsMax}
          unit="itens"
          onChange={(v) => set("maxItemsPerOrder", v)}
          error={errors.maxItemsPerOrder}
        />
        <TextareaField
          label="Texto de observação sobre a entrega"
          optional
          value={draft.deliveryNote}
          onChange={(v) => set("deliveryNote", v)}
          max={RULES_LIMITS.noteMax}
          error={errors.deliveryNote}
        />
        <TextareaField
          label="Texto de observação para pagamento por boleto"
          optional
          value={draft.boletoNote}
          onChange={(v) => set("boletoNote", v)}
          max={RULES_LIMITS.noteMax}
          error={errors.boletoNote}
        />
      </Section>

      <FormBar
        dirty={f.dirty}
        saving={f.saving}
        hasErrors={f.hasErrors}
        onCancel={f.cancel}
        onSave={f.doSave}
      />
    </EditorColumn>
  )
}
