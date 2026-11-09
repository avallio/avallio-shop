import { Alert } from "@medusajs/ui"
import { useEffect, useState } from "react"
import {
  APPEARANCE_DEFAULTS,
  CSS_MAX,
  FONT_OPTIONS,
  getAppearanceSettings,
  resetAppearanceColors,
  saveAppearanceSettings,
  validateAppearance,
  type AppearanceSettings,
  type ButtonShape,
} from "../../lib/checkout-2/appearance"
import {
  SUMMARY_DEFAULTS,
  getSummarySettings,
  type SummarySettings,
} from "../../lib/checkout-2/summary"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  CheckboxField,
  CodeEditor,
  ColorField,
  FieldGrid,
  FormBar,
  HelpText,
  LoadingSkeleton,
  OptionGroup,
  ResetColorsButton,
  Section,
  SelectField,
  SubTitle,
} from "./fields"
import { EditorWithPreview } from "./page-layout"
import { CheckoutFrame } from "./previews"

type ColorKey = {
  [K in keyof AppearanceSettings]: K extends `${string}Color` | `${string}Bg` | `${string}Text`
    ? K
    : never
}[keyof AppearanceSettings]

const shapes: { value: ButtonShape; label: string; preview: string }[] = [
  { value: "rect", label: "Retangular", preview: "0px" },
  { value: "rounded", label: "Arredondado", preview: "8px" },
  { value: "pill", label: "Oval", preview: "999px" },
]

const fonts = FONT_OPTIONS.map((f) => ({ value: f, label: f }))

export const AppearanceEditor = () => {
  const f = useSettingsForm(
    getAppearanceSettings,
    saveAppearanceSettings,
    validateAppearance,
    APPEARANCE_DEFAULTS
  )
  const [summary, setSummary] = useState<SummarySettings>(SUMMARY_DEFAULTS)

  useEffect(() => {
    // readStore já avisou; a prévia segue com os padrões.
    getSummarySettings().then(setSummary).catch(() => {})
  }, [])

  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f
  const color = (k: ColorKey, label: string) => (
    <ColorField
      label={label}
      value={draft[k]}
      onChange={(v) => set(k, v)}
      error={errors[k]}
    />
  )

  return (
    <EditorWithPreview
      preview={<CheckoutFrame appearance={draft} summary={summary} />}
    >
      <Section
        title="Cores"
        action={
          <ResetColorsButton
            onClick={() =>
              f.setDraft(resetAppearanceColors(draft, "general"))
            }
          />
        }
      >
        <SubTitle>Geral</SubTitle>
        <FieldGrid>
          {color("titleColor", "Cor dos títulos")}
          {color("activeStepColor", "Cor da etapa ativa (computador)")}
          {color("discountValueColor", "Cor dos valores com desconto")}
        </FieldGrid>
        <SubTitle>Etiqueta de desconto</SubTitle>
        <FieldGrid>
          {color("tagColor", "Cor da etiqueta")}
          {color("tagTextColor", "Cor do texto da etiqueta")}
        </FieldGrid>
      </Section>

      <Section
        title="Botões"
        action={
          <ResetColorsButton
            onClick={() =>
              f.setDraft(resetAppearanceColors(draft, "buttons"))
            }
          />
        }
      >
        <SubTitle>Botão primário</SubTitle>
        <HelpText>
          Leva o cliente de um bloco para o próximo, como em "Continuar".
        </HelpText>
        <FieldGrid>
          {color("primaryBg", "Cor do botão")}
          {color("primaryText", "Cor do texto")}
        </FieldGrid>
        <SubTitle>Botão secundário</SubTitle>
        <HelpText>Ação dentro do bloco, como "Calcular frete".</HelpText>
        <FieldGrid>
          {color("secondaryBg", "Cor do botão")}
          {color("secondaryText", "Cor do texto")}
        </FieldGrid>
        <SubTitle>Botão terciário</SubTitle>
        <HelpText>
          Links de menor importância, como "Remover cupom".
        </HelpText>
        {color("tertiaryText", "Cor do texto")}
      </Section>

      <Section title="Tipografia">
        <SelectField
          label="Fonte dos títulos"
          value={draft.titleFont}
          options={fonts}
          onChange={(v) => set("titleFont", v)}
        />
        <CheckboxField
          label="Títulos em letras maiúsculas"
          checked={draft.titleUppercase}
          onChange={(v) => set("titleUppercase", v)}
        />
        <SelectField
          label="Fonte dos textos"
          value={draft.textFont}
          options={fonts}
          onChange={(v) => set("textFont", v)}
        />
        <CheckboxField
          label="Botões em letras maiúsculas"
          checked={draft.buttonUppercase}
          onChange={(v) => set("buttonUppercase", v)}
        />
        <HelpText>
          Só fontes abertas. Se a fonte não estiver instalada no aparelho do
          cliente, entra uma fonte do sistema.
        </HelpText>
      </Section>

      <Section title="Formato dos botões">
        <OptionGroup
          label="Formato"
          value={draft.buttonShape}
          options={shapes}
          onChange={(v) => set("buttonShape", v)}
        />
      </Section>

      <Section title="Descontos e cupom">
        <CheckboxField
          label="Destacar o maior desconto por forma de pagamento no início"
          hint="O destaque só aparece quando houver um desconto configurado."
          checked={draft.highlightBestDiscount}
          onChange={(v) => set("highlightBestDiscount", v)}
        />
        <CheckboxField
          label="Mostrar ícone no aviso do cupom de 1ª compra"
          checked={draft.firstPurchasePopupIcon}
          onChange={(v) => set("firstPurchasePopupIcon", v)}
        />
      </Section>

      <Section title="CSS personalizado">
        <Alert variant="warning">
          O código CSS personalizado é aplicado na prévia ao vivo, no simulador de compra e no checkout da loja. Não é necessário incluir tags &lt;style&gt; (elas são tratadas e autocorrigidas automaticamente).
        </Alert>
        <CodeEditor
          label="Código CSS"
          value={draft.customCss}
          onChange={(v) => set("customCss", v)}
          max={CSS_MAX}
          error={errors.customCss}
          placeholder={":root {\n  --default-radius: 4px;\n}"}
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
