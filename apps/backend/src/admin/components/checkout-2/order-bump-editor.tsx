import { Alert } from "@medusajs/ui"
import { contrast, isHex, safeColor } from "../../lib/checkout-2/colors"
import {
  ORDER_BUMP_DEFAULTS,
  getOrderBumpStyle,
  saveOrderBumpStyle,
  validateOrderBump,
} from "../../lib/checkout-2/order-bump"
import { useSettingsForm } from "../../lib/checkout-2/use-settings-form"
import {
  ColorField,
  FieldGrid,
  FormBar,
  LoadingSkeleton,
  ResetColorsButton,
  Section,
  SubTitle,
} from "./fields"
import { EditorWithPreview } from "./page-layout"
import { PreviewCard } from "./previews"

export const OrderBumpEditor = () => {
  const f = useSettingsForm(
    getOrderBumpStyle,
    saveOrderBumpStyle,
    validateOrderBump,
    ORDER_BUMP_DEFAULTS
  )
  if (!f.loaded) {
    return <LoadingSkeleton />
  }
  const { draft, set, errors } = f
  const lowContrast =
    isHex(draft.buttonColor) && contrast(draft.buttonColor, "#FFFFFF") < 4.5

  return (
    <EditorWithPreview
      preview={
        <PreviewCard title="Prévia do order bump">
          <div
            className="mx-auto max-w-sm rounded-md border p-4 text-black"
            style={{
              background: safeColor(draft.offerBg, "#D4FFE2"),
              borderColor: safeColor(draft.offerBorder, "#D0D0D0"),
            }}
          >
            <p className="mb-3 inline-block rounded-sm bg-white/70 px-2 py-1 text-xs font-semibold">
              VOCÊ TEM 1 OFERTA!
            </p>
            <div className="flex gap-3">
              <div aria-hidden className="h-14 w-14 shrink-0 rounded-md bg-white/70" />
              <div className="text-sm">
                <p className="font-medium">Produto de exemplo</p>
                <p className="font-semibold">por R$ 22,00</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <span className="rounded-md border border-gray-400 bg-white px-2 py-1.5">
                Cor: selecione
              </span>
              <span className="rounded-md border border-gray-400 bg-white px-2 py-1.5">
                Tamanho: selecione
              </span>
            </div>
            <p className="mt-3 text-sm font-medium">Aproveite esta oferta</p>
            <p className="text-xs">Leve junto com o seu pedido, só agora.</p>
            <span
              className="mt-3 block rounded-md px-3 py-2 text-center text-sm font-semibold text-white"
              style={{ background: safeColor(draft.buttonColor, "#1F7A4D") }}
            >
              + Adicionar oferta
            </span>
          </div>
        </PreviewCard>
      }
    >
      <Section
        title="Cores"
        action={
          <ResetColorsButton onClick={() => f.setDraft(ORDER_BUMP_DEFAULTS)} />
        }
      >
        <SubTitle>Área da oferta</SubTitle>
        <FieldGrid>
          <ColorField
            label="Cor do fundo"
            value={draft.offerBg}
            onChange={(v) => set("offerBg", v)}
            error={errors.offerBg}
          />
          <ColorField
            label="Cor da borda"
            value={draft.offerBorder}
            onChange={(v) => set("offerBorder", v)}
            error={errors.offerBorder}
          />
        </FieldGrid>
        <SubTitle>Botão</SubTitle>
        <ColorField
          label="Cor do botão"
          value={draft.buttonColor}
          onChange={(v) => set("buttonColor", v)}
          error={errors.buttonColor}
        />
        {lowContrast && (
          <Alert variant="warning">
            O texto branco do botão fica difícil de ler nessa cor. Escolha uma
            mais escura.
          </Alert>
        )}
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
