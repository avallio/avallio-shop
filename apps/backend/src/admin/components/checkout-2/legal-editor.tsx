import {
  LEGAL_DEFAULTS,
  getLegalInfo,
  saveLegalInfo,
  validateLegal,
  type LegalInfo,
} from "../../lib/checkout-2/footer"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import { FormBar, LoadingSkeleton, Section, TextField } from "./fields"
import { EditorColumn } from "./page-layout"

const fields: { key: keyof LegalInfo; label: string }[] = [
  { key: "storeName", label: "Nome da loja" },
  { key: "siteUrl", label: "Endereço do site" },
  { key: "address", label: "Endereço da loja" },
  { key: "legalName", label: "Razão social (ou nome completo)" },
  { key: "taxId", label: "CNPJ (ou CPF)" },
]

export const LegalEditor = () => {
  const f = useSettingsForm(
    getLegalInfo,
    saveLegalInfo,
    validateLegal,
    LEGAL_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }

  return (
    <EditorColumn>
      <Section title="Dados da loja">
        {fields.map(({ key, label }) => (
          <TextField
            key={key}
            label={label}
            value={f.draft[key]}
            onChange={(v) => f.set(key, v)}
            error={f.errors[key]}
          />
        ))}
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
