import {
  RULES_DEFAULTS,
  getRulesSettings,
  saveRulesFields,
  validateRules,
} from "../../lib/shared/rules"
import { useSettingsForm } from "../../lib/shared/use-settings-form"
import { CheckboxField, FormBar, LoadingSkeleton, Section } from "./fields"
import { EditorColumn } from "./page-layout"

/** Liga o modo "Direto no checkout" do carrinho. Desligado, o cliente volta para a página do carrinho. */
export const DirectCheckoutEditor = () => {
  const f = useSettingsForm(getRulesSettings, (draft) => saveRulesFields(draft, ["cartMode"]), validateRules, RULES_DEFAULTS)
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set } = f

  return (
    <EditorColumn>
      <Section title="Botão de comprar">
        <CheckboxField
          label="Levar o cliente direto ao checkout ao clicar em comprar"
          hint="Ligado: o botão de comprar pula o carrinho e abre o checkout. Desligado: o cliente vai para a página do carrinho."
          checked={draft.cartMode === "checkout"}
          onChange={(v) => set("cartMode", v ? "checkout" : "page")}
        />
      </Section>

      <FormBar dirty={f.dirty} saving={f.saving} hasErrors={f.hasErrors} onCancel={f.cancel} onSave={f.doSave} />
    </EditorColumn>
  )
}
