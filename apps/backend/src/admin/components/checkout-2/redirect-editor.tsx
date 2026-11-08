import {
  REDIRECT_DEFAULTS,
  REDIRECT_FIELDS,
  getRedirectSettings,
  saveRedirectSettings,
  validateRedirect,
} from "../../lib/checkout-2/redirect"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import { FormBar, LoadingSkeleton, Section, TextField } from "./fields"
import { EditorColumn } from "./page-layout"

export const RedirectEditor = () => {
  const f = useSettingsForm(
    getRedirectSettings,
    saveRedirectSettings,
    validateRedirect,
    REDIRECT_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }

  return (
    <EditorColumn>
      <Section title="Depois da compra">
        {REDIRECT_FIELDS.map(({ key, label }) => (
          <TextField
            key={key}
            label={label}
            type="url"
            placeholder="https://..."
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
