import { Alert } from "@medusajs/ui"
import {
  SCRIPTS_DEFAULTS,
  SCRIPT_MAX,
  getScriptsSettings,
  saveScriptsSettings,
  validateScripts,
} from "../../lib/checkout-2/scripts"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  CodeEditor,
  FormBar,
  HelpText,
  LoadingSkeleton,
  Section,
} from "./fields"
import { EditorColumn } from "./page-layout"

export const ScriptsEditor = () => {
  const f = useSettingsForm(
    getScriptsSettings,
    saveScriptsSettings,
    validateScripts,
    SCRIPTS_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f

  return (
    <EditorColumn>
      <Section title="Página de obrigado">
        <Alert variant="warning">
          Use com cuidado: este código roda na página de obrigado dos seus
          clientes e você responde por ele. Nunca cole código de uma fonte que
          você não conhece.
        </Alert>
        <CodeEditor
          label="Script da página de obrigado"
          value={draft.thankYouScript}
          onChange={(v) => set("thankYouScript", v)}
          max={SCRIPT_MAX}
          error={errors.thankYouScript}
          placeholder={"<script>\n  // seu código aqui\n</script>"}
        />
        <HelpText>
          Disparado só nas páginas de obrigado. Aqui no editor o código nunca é
          executado.
        </HelpText>
      </Section>

      <Section title="Meta tags">
        <HelpText>
          Para verificar o domínio da loja ou outras verificações. Só tags{" "}
          <code>&lt;meta&gt;</code>.
        </HelpText>
        <CodeEditor
          label="Meta tags"
          value={draft.metaTags}
          onChange={(v) => set("metaTags", v)}
          max={SCRIPT_MAX}
          error={errors.metaTags}
          placeholder={'<meta name="verificacao" content="codigo">'}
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
