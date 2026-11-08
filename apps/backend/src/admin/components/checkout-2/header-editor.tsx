import {
  HEADER_DEFAULTS,
  HEADER_LIMITS,
  getHeaderSettings,
  resetHeaderColors,
  saveHeaderSettings,
  validateHeader,
  type LogoPosition,
} from "../../lib/checkout-2/header"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  CheckboxField,
  ColorField,
  FieldGrid,
  FormBar,
  HelpText,
  ImageUpload,
  LoadingSkeleton,
  NumberStepper,
  ResetColorsButton,
  RichTextMini,
  Section,
  SelectField,
  TextField,
} from "./fields"
import { EditorWithPreview } from "./page-layout"
import { HeaderPreview, PreviewCard } from "./previews"

const positions: { value: LogoPosition; label: string }[] = [
  { value: "left", label: "Esquerda" },
  { value: "center", label: "Centro" },
  { value: "right", label: "Direita" },
]

export const HeaderEditor = () => {
  const f = useSettingsForm(
    getHeaderSettings,
    saveHeaderSettings,
    validateHeader,
    HEADER_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f

  return (
    <EditorWithPreview
      preview={
        <PreviewCard>
          <HeaderPreview s={draft} />
        </PreviewCard>
      }
    >
      <Section
        title="Cores"
        action={
          <ResetColorsButton
            onClick={() => f.setDraft(resetHeaderColors(draft, "header"))}
          />
        }
      >
        <FieldGrid>
          <ColorField
            label="Cor do cabeçalho"
            value={draft.headerColor}
            onChange={(v) => set("headerColor", v)}
            error={errors.headerColor}
          />
          <ColorField
            label="Cor dos elementos"
            value={draft.elementsColor}
            onChange={(v) => set("elementsColor", v)}
            error={errors.elementsColor}
          />
        </FieldGrid>
        <HelpText>
          Prefira cores com bom contraste, para que o logotipo e os textos
          continuem legíveis.
        </HelpText>
      </Section>

      <Section title="Logotipo">
        <ImageUpload
          label="Imagem"
          value={draft.logoDataUrl}
          onChange={(v) => set("logoDataUrl", v)}
          maxBytes={HEADER_LIMITS.logoBytes}
          hint="Formatos .jpg e .png, até 500 KB. Tamanho sugerido: 300 x 90 px."
        />
        <CheckboxField
          label="Usar o logotipo da marca dos produtos"
          checked={draft.useBrandLogo}
          onChange={(v) => set("useBrandLogo", v)}
        />
        <SelectField
          label="Posição do logotipo"
          value={draft.logoPosition}
          options={positions}
          onChange={(v) => set("logoPosition", v)}
        />
      </Section>

      <Section
        title="Barra de aviso e cronômetro"
        action={
          <ResetColorsButton
            onClick={() => f.setDraft(resetHeaderColors(draft, "bar"))}
          />
        }
      >
        <HelpText>
          A barra aparece logo abaixo do cabeçalho. Sem texto e com o cronômetro
          em 0, ela fica oculta.
        </HelpText>
        <RichTextMini
          label="Texto do aviso"
          value={draft.announcementHtml}
          onChange={(v) => set("announcementHtml", v)}
        />
        <TextField
          label="Texto do cronômetro"
          value={draft.timerText}
          onChange={(v) => set("timerText", v)}
          max={HEADER_LIMITS.timerTextChars}
          error={errors.timerText}
        />
        <NumberStepper
          label="Duração do cronômetro"
          value={draft.timerMinutes}
          onChange={(v) => set("timerMinutes", v)}
          min={0}
          max={HEADER_LIMITS.timerMinutesMax}
          unit="minutos (use 0 para não exibir)"
          error={errors.timerMinutes}
        />
        <FieldGrid>
          <ColorField
            label="Cor da barra"
            value={draft.barColor}
            onChange={(v) => set("barColor", v)}
            error={errors.barColor}
          />
          <ColorField
            label="Cor do texto"
            value={draft.barTextColor}
            onChange={(v) => set("barTextColor", v)}
            error={errors.barTextColor}
          />
          <ColorField
            label="Cor do cronômetro"
            value={draft.timerColor}
            onChange={(v) => set("timerColor", v)}
            error={errors.timerColor}
          />
        </FieldGrid>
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
