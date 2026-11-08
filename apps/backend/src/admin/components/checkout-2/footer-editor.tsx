import { Alert } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  FOOTER_DEFAULTS,
  LEGAL_DEFAULTS,
  getFooterSettings,
  getLegalInfo,
  resetFooterColors,
  saveFooterSettings,
  validateFooter,
  type LegalInfo,
  type MobileAlignment,
} from "../../lib/checkout-2/footer"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  CheckboxField,
  ColorField,
  FieldGrid,
  FormBar,
  HelpText,
  LoadingSkeleton,
  ResetColorsButton,
  Section,
  SelectField,
  TextField,
} from "./fields"
import { EditorWithPreview } from "./page-layout"
import { FooterPreview, PreviewCard } from "./previews"

const alignments: { value: MobileAlignment; label: string }[] = [
  { value: "center", label: "Centralizado" },
  { value: "left", label: "À esquerda" },
]

export const FooterEditor = () => {
  const f = useSettingsForm(
    getFooterSettings,
    saveFooterSettings,
    validateFooter,
    FOOTER_DEFAULTS
  )
  const [legal, setLegal] = useState<LegalInfo>(LEGAL_DEFAULTS)

  useEffect(() => {
    // readStore já avisou; a prévia segue sem os dados da loja.
    getLegalInfo().then(setLegal).catch(() => {})
  }, [])

  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f
  const missingLegal =
    (draft.showStoreName && !legal.storeName) ||
    (draft.showSiteUrl && !legal.siteUrl) ||
    (draft.showStoreAddress && !legal.address) ||
    (draft.showLegalInfo && !(legal.legalName && legal.taxId))

  return (
    <EditorWithPreview
      preview={
        <PreviewCard>
          <FooterPreview s={draft} legal={legal} />
        </PreviewCard>
      }
    >
      <Section
        title="Cores"
        action={
          <ResetColorsButton
            onClick={() => f.setDraft(resetFooterColors(draft))}
          />
        }
      >
        <FieldGrid>
          <ColorField
            label="Cor do rodapé"
            value={draft.footerColor}
            onChange={(v) => set("footerColor", v)}
            error={errors.footerColor}
          />
          <ColorField
            label="Cor do texto"
            value={draft.textColor}
            onChange={(v) => set("textColor", v)}
            error={errors.textColor}
          />
        </FieldGrid>
      </Section>

      <Section title="Atendimento">
        <SelectField
          label="Mostrar atendimento?"
          value={draft.showSupport ? "yes" : "no"}
          options={[
            { value: "no", label: "Não" },
            { value: "yes", label: "Sim" },
          ]}
          onChange={(v) => set("showSupport", v === "yes")}
        />
        {draft.showSupport && (
          <>
            <TextField
              label="Telefone ou WhatsApp"
              value={draft.supportPhone}
              onChange={(v) => set("supportPhone", v)}
              error={errors.supportPhone}
            />
            <TextField
              label="E-mail"
              type="email"
              value={draft.supportEmail}
              onChange={(v) => set("supportEmail", v)}
              error={errors.supportEmail}
            />
          </>
        )}
      </Section>

      <Section title="Itens do rodapé">
        <SelectField
          label="Posição no celular"
          value={draft.mobileAlignment}
          options={alignments}
          onChange={(v) => set("mobileAlignment", v)}
        />
        <CheckboxField
          label="Mostrar ícones das formas de pagamento"
          checked={draft.showPaymentIcons}
          onChange={(v) => set("showPaymentIcons", v)}
        />
        <CheckboxField
          label="Mostrar selo de segurança"
          checked={draft.showSecuritySeal}
          onChange={(v) => set("showSecuritySeal", v)}
        />
        <CheckboxField
          label="Mostrar o nome da loja"
          checked={draft.showStoreName}
          onChange={(v) => set("showStoreName", v)}
        />
        <CheckboxField
          label="Mostrar o endereço do site"
          checked={draft.showSiteUrl}
          onChange={(v) => set("showSiteUrl", v)}
        />
        <CheckboxField
          label="Mostrar o endereço da loja"
          checked={draft.showStoreAddress}
          onChange={(v) => set("showStoreAddress", v)}
        />
        <CheckboxField
          label="Mostrar razão social e CNPJ (ou nome completo e CPF)"
          checked={draft.showLegalInfo}
          onChange={(v) => set("showLegalInfo", v)}
        />
        <HelpText>
          <Link
            to="/checkout-2/dados-da-loja"
            className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
          >
            Cadastre os dados da loja
          </Link>{" "}
          usados nestes itens.
        </HelpText>
        {missingLegal && (
          <Alert variant="warning">
            Há itens marcados sem dado cadastrado: eles não aparecem no rodapé.
          </Alert>
        )}
        <HelpText>
          A lei brasileira do e-commerce (Decreto 7.962/13) pede que endereço,
          razão social, CNPJ, telefone, e-mail e formas de pagamento fiquem
          visíveis na loja.
        </HelpText>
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
