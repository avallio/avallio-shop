import {
  CART_BUTTON_TEXT_MAX,
  RULES_DEFAULTS,
  getRulesSettings,
  saveRulesFields,
  validateRules,
} from "../../lib/shared/rules"
import { useSettingsForm } from "../../lib/shared/use-settings-form"
import { ColorField, FormBar, LoadingSkeleton, Section, TextField } from "./fields"
import { CartLivePreview } from "./cart-live-preview"
import { EditorWithPreview } from "./page-layout"

// Só estes campos são gravados por esta tela.
const APPEARANCE_KEYS = [
  "cartButtonText",
  "drawerBg",
  "drawerText",
  "drawerButtonBg",
  "drawerButtonText",
  "drawerAccent",
] as const

export const CartAppearanceEditor = () => {
  const f = useSettingsForm(getRulesSettings, (draft) => saveRulesFields(draft, APPEARANCE_KEYS), validateRules, RULES_DEFAULTS)
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f

  return (
    <EditorWithPreview preview={<CartLivePreview settings={draft} />}>
      <Section title="Botão de finalizar compra">
        <TextField
          label="Texto do botão"
          value={draft.cartButtonText}
          onChange={(v) => set("cartButtonText", v)}
          max={CART_BUTTON_TEXT_MAX}
          error={errors.cartButtonText}
        />
        <p className="txt-small text-ui-fg-subtle">Vale para a sacola, o menu suspenso e a página do carrinho.</p>
      </Section>

      <Section title="Cores da sacola">
        <ColorField label="Fundo" value={draft.drawerBg} onChange={(v) => set("drawerBg", v)} error={errors.drawerBg} />
        <ColorField label="Texto" value={draft.drawerText} onChange={(v) => set("drawerText", v)} error={errors.drawerText} />
        <ColorField label="Cor do botão" value={draft.drawerButtonBg} onChange={(v) => set("drawerButtonBg", v)} error={errors.drawerButtonBg} />
        <ColorField label="Texto do botão" value={draft.drawerButtonText} onChange={(v) => set("drawerButtonText", v)} error={errors.drawerButtonText} />
        <ColorField label="Barra de frete grátis" value={draft.drawerAccent} onChange={(v) => set("drawerAccent", v)} error={errors.drawerAccent} />
      </Section>

      <FormBar dirty={f.dirty} saving={f.saving} hasErrors={f.hasErrors} onCancel={f.cancel} onSave={f.doSave} />
    </EditorWithPreview>
  )
}
