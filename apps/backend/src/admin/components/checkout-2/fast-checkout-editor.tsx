import { Label, Switch, Text } from "@medusajs/ui"
import {
  FAST_DEFAULTS,
  getFastCheckout,
  saveFastCheckout,
  validateFast,
} from "../../lib/checkout-2/fast-checkout"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import { FormBar, LoadingSkeleton, Section } from "./fields"
import { EditorColumn } from "./page-layout"

export const FastCheckoutEditor = () => {
  const f = useSettingsForm(
    getFastCheckout,
    saveFastCheckout,
    validateFast,
    FAST_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }

  return (
    <EditorColumn>
      <Section title="Reconhecimento de clientes">
        <div className="flex items-start gap-x-3">
          <Switch
            id="fast-checkout"
            checked={f.draft.enabled}
            onCheckedChange={(v) => f.set("enabled", v)}
          />
          <div>
            <Label htmlFor="fast-checkout" size="small" weight="plus">
              Checkout rápido
            </Label>
            <Text size="small" className="text-ui-fg-subtle mt-1">
              Preenche dados pessoais e de entrega de clientes que já compraram
              na sua loja. Não usa dados de outras lojas.
            </Text>
          </div>
        </div>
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
