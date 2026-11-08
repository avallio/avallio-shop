import { useEffect, useState } from "react"
import {
  APPEARANCE_DEFAULTS,
  getAppearanceSettings,
  type AppearanceSettings,
} from "../../lib/checkout-2/appearance"
import {
  SUMMARY_DEFAULTS,
  getSummarySettings,
  saveSummarySettings,
  validateSummary,
  type MobileSummary,
} from "../../lib/checkout-2/summary"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  CheckboxField,
  FormBar,
  HelpText,
  LoadingSkeleton,
  Section,
  SelectField,
} from "./fields"
import { EditorWithPreview } from "./page-layout"
import { CheckoutFrame } from "./previews"

const modes: { value: MobileSummary; label: string }[] = [
  { value: "closed", label: "Resumo fechado" },
  { value: "open", label: "Resumo aberto" },
]

export const SummaryEditor = () => {
  const f = useSettingsForm(
    getSummarySettings,
    saveSummarySettings,
    validateSummary,
    SUMMARY_DEFAULTS
  )
  const [appearance, setAppearance] =
    useState<AppearanceSettings>(APPEARANCE_DEFAULTS)

  useEffect(() => {
    // readStore já avisou; a prévia segue com os padrões.
    getAppearanceSettings().then(setAppearance).catch(() => {})
  }, [])

  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set } = f

  return (
    <EditorWithPreview
      preview={<CheckoutFrame appearance={appearance} summary={draft} />}
    >
      <Section title="Configurações">
        <SelectField
          label="Resumo da compra no celular"
          value={draft.mobileSummary}
          options={modes}
          onChange={(v) => set("mobileSummary", v)}
        />
        <HelpText>
          A prévia acompanha a escolha quando você alterna para "Celular".
        </HelpText>
        <CheckboxField
          label="Mostrar o campo de cupom de desconto"
          checked={draft.showCoupon}
          onChange={(v) => set("showCoupon", v)}
        />
        <CheckboxField
          label="Permitir que o cliente mude a quantidade dos itens"
          checked={draft.allowQtyChange}
          onChange={(v) => set("allowQtyChange", v)}
        />
      </Section>

      <Section title="Observação da compra">
        <HelpText>
          Adiciona ao checkout um campo para o cliente deixar um recado sobre o
          pedido.
        </HelpText>
        <CheckboxField
          label="Mostrar o campo de observação"
          checked={draft.showOrderNote}
          onChange={(v) => set("showOrderNote", v)}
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
