import { ChevronDownMini, ChevronRightMini, Link as LinkIcon } from "@medusajs/icons"
import { Checkbox, Hint, IconButton, Input, Label, Textarea, clx } from "@medusajs/ui"
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { wrapSelection } from "../../../../lib/thema/richtext"
import { IMAGE_PLACEHOLDERS, isValueField } from "../../../../lib/thema/schema"
import { LINK_SUGGESTIONS } from "../../../../lib/thema/templates"
import { useStoreCollections } from "./store-collections"
import type { ColorScheme, Field, Menu, Value, Values } from "../../../../lib/thema/types"
import { isSafeImage, isSafeUrl } from "../../../../lib/thema/url"
import { ImageUpload } from "../../shared/fields"

type OnChange = (id: string, value: Value, coalesce: boolean) => void

interface Ctx {
  schemes: ColorScheme[]
  onEditSchemes: () => void
  menus: Menu[]
}

/** Campo nativo com a mesma cara dos campos do painel. */
export const nativeControl =
  "bg-ui-bg-field hover:bg-ui-bg-field-hover shadow-borders-base txt-compact-small text-ui-fg-base w-full rounded-md px-2 outline-none transition-fg focus-visible:shadow-borders-interactive-with-active disabled:opacity-50 aria-[invalid=true]:shadow-borders-error"

const Row = ({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) => (
  <div className="flex flex-col gap-y-1.5">
    <Label htmlFor={htmlFor} size="small" weight="plus">
      {label}
    </Label>
    {children}
  </div>
)

const Slider = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "slider" }>
  value: number
  onChange: (v: number, coalesce: boolean) => void
}) => {
  const id = useId()
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  const clamp = (n: number) => Math.min(f.max, Math.max(f.min, n))
  const commit = (text: string) => {
    const n = Number(text)
    if (text.trim() === "" || !Number.isFinite(n)) {
      setDraft(String(value))
      return
    }
    const next = clamp(n)
    setDraft(String(next))
    if (next !== value) {
      onChange(next, false)
    }
  }
  return (
    <Row label={f.label} htmlFor={id}>
      <div className="flex items-center gap-x-2">
        <input
          id={id}
          type="range"
          min={f.min}
          max={f.max}
          step={f.step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value), true)}
          className="min-w-0 flex-1 accent-[var(--bg-interactive)] outline-none focus-visible:shadow-borders-focus"
        />
        <div className="flex shrink-0 items-center gap-x-1">
          <input
            type="number"
            inputMode="numeric"
            aria-label={`${f.label}, valor`}
            min={f.min}
            max={f.max}
            step={f.step}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              const n = Number(e.target.value)
              if (e.target.value !== "" && Number.isFinite(n) && n >= f.min && n <= f.max && n !== value) {
                onChange(n, true)
              }
            }}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && commit((e.target as HTMLInputElement).value)}
            className={clx(nativeControl, "h-7 w-16 text-right")}
          />
          {f.unit ? <span className="txt-compact-xsmall text-ui-fg-muted w-5">{f.unit}</span> : null}
        </div>
      </div>
    </Row>
  )
}

const Segmented = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "segmented" }>
  value: string
  onChange: (v: string) => void
}) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = f.options.length
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + n) % n
          : -1
    if (to < 0) {
      return
    }
    e.preventDefault()
    onChange(f.options[to].value)
    refs.current[to]?.focus()
  }
  return (
    <div className="flex flex-col gap-y-1.5">
      <span className="txt-compact-small-plus text-ui-fg-base">{f.label}</span>
      <div role="radiogroup" aria-label={f.label} className="bg-ui-bg-component flex rounded-md p-0.5">
        {f.options.map((o, i) => {
          const on = o.value === value
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => onKey(e, i)}
              className={clx(
                "txt-compact-small h-7 flex-1 rounded px-2 outline-none focus-visible:shadow-borders-focus",
                on
                  ? "bg-ui-bg-base text-ui-fg-base shadow-elevation-card-rest"
                  : "text-ui-fg-subtle hover:text-ui-fg-base"
              )}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const SelectF = ({
  f,
  value,
  onChange,
  ctx,
}: {
  f: Extract<Field, { kind: "select" }>
  value: string
  ctx: Ctx
  onChange: (v: string) => void
}) => {
  const id = useId()
  const collections = useStoreCollections()
  const options =
    f.dynamic === "collections"
      ? [...f.options, ...collections.map((c) => ({ value: c.handle, label: c.title }))]
      : f.dynamic === "menus"
        ? [{ value: "", label: "Nenhum" }, ...ctx.menus.map((m) => ({ value: m.id, label: m.name }))]
        : f.options
  return (
    <Row label={f.label} htmlFor={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={clx(nativeControl, "h-8")}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Row>
  )
}

const TextF = ({
  f,
  value,
  onChange,
  multiline,
}: {
  f: Extract<Field, { kind: "text" | "textarea" }>
  value: string
  onChange: (v: string) => void
  multiline: boolean
}) => {
  const id = useId()
  return (
    <Row label={f.label} htmlFor={id}>
      {multiline ? (
        <Textarea id={id} value={value} maxLength={f.max} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} type="text" size="small" value={value} maxLength={f.max} onChange={(e) => onChange(e.target.value)} />
      )}
    </Row>
  )
}

const RichTextF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "richtext" }>
  value: string
  onChange: (v: string, coalesce: boolean) => void
}) => {
  const id = useId()
  const ref = useRef<HTMLTextAreaElement>(null)
  const wrap = (kind: "b" | "i" | "a") => {
    const el = ref.current
    if (!el) {
      return
    }
    const r = wrapSelection(value, el.selectionStart, el.selectionEnd, kind)
    onChange(r.value, false)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(r.start, r.end)
    })
  }
  return (
    <Row label={f.label} htmlFor={id}>
      <div className="bg-ui-bg-field shadow-borders-base focus-within:shadow-borders-interactive-with-active rounded-md">
        <div role="toolbar" aria-label={`Formatação de ${f.label}`} className="border-ui-border-base flex gap-x-1 border-b p-1">
          <IconButton size="small" variant="transparent" type="button" aria-label="Negrito" onClick={() => wrap("b")}>
            <span className="txt-compact-small-plus" aria-hidden>
              N
            </span>
          </IconButton>
          <IconButton size="small" variant="transparent" type="button" aria-label="Itálico" onClick={() => wrap("i")}>
            <span className="txt-compact-small italic" aria-hidden>
              I
            </span>
          </IconButton>
          <IconButton size="small" variant="transparent" type="button" aria-label="Link" onClick={() => wrap("a")}>
            <LinkIcon />
          </IconButton>
        </div>
        <textarea
          ref={ref}
          id={id}
          value={value}
          maxLength={f.max}
          rows={4}
          aria-describedby={`${id}-hint`}
          onChange={(e) => onChange(e.target.value, true)}
          className="txt-compact-small text-ui-fg-base w-full resize-y bg-transparent px-2 py-2 outline-none"
        />
      </div>
      <Hint id={`${id}-hint`}>
        Use **negrito**, *itálico* e [texto](endereço). {value.length}/{f.max}
      </Hint>
    </Row>
  )
}

const LinkF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "link" }>
  value: string
  onChange: (v: string) => void
}) => {
  const id = useId()
  const ok = isSafeUrl(value)
  return (
    <Row label={f.label} htmlFor={id}>
      <Input
        id={id}
        type="text"
        size="small"
        value={value}
        list={`${id}-list`}
        placeholder="Colar um link ou pesquisar"
        autoComplete="off"
        aria-invalid={ok ? undefined : true}
        aria-describedby={ok ? undefined : `${id}-err`}
        onChange={(e) => onChange(e.target.value)}
      />
      <datalist id={`${id}-list`}>
        {LINK_SUGGESTIONS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </datalist>
      {ok ? null : (
        <Hint id={`${id}-err`} variant="error">
          Endereço não permitido. Use um caminho interno, http, https, mailto ou tel.
        </Hint>
      )}
    </Row>
  )
}

/** Logo enviado do computador, com o mesmo upload do checkout. Vazio quando não há logo. */
const LogoF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "logo" }>
  value: string
  onChange: (v: string, coalesce: boolean) => void
}) => (
  <ImageUpload
    label={f.label}
    value={value || null}
    onChange={(v) => onChange(v ?? "", false)}
    maxBytes={Infinity}
    compressTo={f.maxSide}
    hint="Use uma imagem .png ou .jpg. Imagens grandes são reduzidas automaticamente. Sem logo, aparece o nome da loja."
  />
)

const ImageF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "image" }>
  value: string
  onChange: (v: string, coalesce: boolean) => void
}) => {
  const id = useId()
  const custom = !value.startsWith("ph:")
  const ok = isSafeImage(value)
  return (
    <Row label={f.label} htmlFor={id}>
      <select
        id={id}
        value={custom ? "custom" : value}
        onChange={(e) => onChange(e.target.value === "custom" ? "https://" : e.target.value, false)}
        className={clx(nativeControl, "h-8")}
      >
        {IMAGE_PLACEHOLDERS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
        <option value="custom">Imagem da web (https)</option>
      </select>
      {custom ? (
        <>
          <Input
            type="text"
            size="small"
            aria-label={`${f.label}, endereço da imagem`}
            value={value}
            placeholder="https://exemplo.com/imagem.jpg"
            aria-invalid={ok ? undefined : true}
            aria-describedby={ok ? undefined : `${id}-err`}
            onChange={(e) => onChange(e.target.value, true)}
          />
          {ok ? null : (
            <Hint id={`${id}-err`} variant="error">
              Use um endereço que comece com https://.
            </Hint>
          )}
        </>
      ) : null}
    </Row>
  )
}

const ColorF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "color" }>
  value: string
  onChange: (v: string, coalesce: boolean) => void
}) => {
  const id = useId()
  const ok = /^#[0-9a-fA-F]{6}$/.test(value)
  return (
    <Row label={f.label} htmlFor={id}>
      <div className="flex gap-x-2">
        <input
          type="color"
          aria-label={`${f.label}, seletor de cor`}
          value={ok ? value : "#000000"}
          onChange={(e) => onChange(e.target.value, true)}
          className="bg-ui-bg-field shadow-borders-base h-8 w-8 shrink-0 cursor-pointer rounded-md p-1"
        />
        <Input
          id={id}
          type="text"
          size="small"
          value={value}
          maxLength={7}
          className="font-mono"
          aria-invalid={ok ? undefined : true}
          onChange={(e) => onChange(e.target.value, true)}
        />
      </div>
      {ok ? null : <Hint variant="error">Use o formato #RRGGBB.</Hint>}
    </Row>
  )
}

const SchemeF = ({
  f,
  value,
  ctx,
  onChange,
}: {
  f: Extract<Field, { kind: "colorScheme" }>
  value: string
  ctx: Ctx
  onChange: (v: string) => void
}) => (
  <div className="flex flex-col gap-y-1.5">
    <span className="txt-compact-small-plus text-ui-fg-base">{f.label}</span>
    <div role="radiogroup" aria-label={f.label} className="grid grid-cols-4 gap-2">
      {ctx.schemes.map((s) => {
        const on = s.id === value
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={s.name}
            title={s.name}
            onClick={() => onChange(s.id)}
            style={{ background: s.bg, color: s.text }}
            className={clx(
              "txt-compact-small-plus flex h-8 items-center justify-center rounded-md border outline-none focus-visible:shadow-borders-focus",
              on ? "border-ui-border-interactive shadow-borders-interactive-with-active" : "border-ui-border-strong"
            )}
          >
            <span>Aa</span>
            <span aria-hidden className="ml-1 inline-block size-2 rounded-full" style={{ background: s.accent }} />
          </button>
        )
      })}
    </div>
    <button
      type="button"
      onClick={ctx.onEditSchemes}
      className="txt-compact-small text-ui-fg-interactive self-start rounded underline outline-none focus-visible:shadow-borders-focus"
    >
      Editar esquemas
    </button>
  </div>
)

const CheckboxF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "checkbox" }>
  value: boolean
  onChange: (v: boolean) => void
}) => {
  const id = useId()
  return (
    <div className="flex items-center gap-x-2">
      <Checkbox id={id} checked={value} onCheckedChange={(v) => onChange(v === true)} />
      <Label htmlFor={id} size="small">
        {f.label}
      </Label>
    </div>
  )
}

const CssF = ({
  f,
  value,
  onChange,
}: {
  f: Extract<Field, { kind: "css" }>
  value: string
  onChange: (v: string, coalesce: boolean) => void
}) => {
  const id = useId()
  const [open, setOpen] = useState(value !== "")
  return (
    <div className="border-ui-border-base border-t pt-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={() => setOpen((o) => !o)}
        className="txt-compact-small-plus text-ui-fg-base flex w-full items-center justify-between rounded py-1 outline-none focus-visible:shadow-borders-focus"
      >
        {f.label}
        {open ? <ChevronDownMini /> : <ChevronRightMini />}
      </button>
      {open ? (
        <div id={`${id}-body`} className="mt-1 flex flex-col gap-y-1">
          <Textarea
            aria-label={f.label}
            value={value}
            maxLength={f.max}
            rows={5}
            spellCheck={false}
            placeholder="color: red;"
            className="font-mono"
            onChange={(e) => onChange(e.target.value, true)}
          />
          <Hint>
            {f.id === "customCss" ? "Vale para a loja inteira." : "Vale só para esta seção."} {value.length}/{f.max}
          </Hint>
        </div>
      ) : null}
    </div>
  )
}

/** Mostra a lista de campos de uma seção, bloco ou grupo de configurações, respeitando os campos condicionais. */
export const FieldList = ({
  fields,
  values,
  onChange,
  ctx,
}: {
  fields: Field[]
  values: Values
  onChange: OnChange
  ctx: Ctx
}) => (
  <div className="flex flex-col gap-y-4">
    {fields.map((f) => {
      if (f.visibleWhen && values[f.visibleWhen.field] !== f.visibleWhen.equals) {
        return null
      }
      if (!isValueField(f)) {
        return (
          <h3 key={f.id} className="txt-compact-small-plus text-ui-fg-base border-ui-border-base mt-2 border-t pt-3">
            {f.label}
          </h3>
        )
      }
      const v = values[f.id] ?? f.default
      const set = (value: Value, coalesce = false) => onChange(f.id, value, coalesce)
      switch (f.kind) {
        case "slider":
          return <Slider key={f.id} f={f} value={Number(v)} onChange={set} />
        case "segmented":
          return <Segmented key={f.id} f={f} value={String(v)} onChange={(x) => set(x)} />
        case "select":
          return <SelectF key={f.id} f={f} value={String(v)} onChange={(x) => set(x)} ctx={ctx} />
        case "text":
          return <TextF key={f.id} f={f} value={String(v)} onChange={(x) => set(x, true)} multiline={false} />
        case "textarea":
          return <TextF key={f.id} f={f} value={String(v)} onChange={(x) => set(x, true)} multiline />
        case "richtext":
          return <RichTextF key={f.id} f={f} value={String(v)} onChange={(x, c) => set(x, c)} />
        case "link":
          return <LinkF key={f.id} f={f} value={String(v)} onChange={(x) => set(x, true)} />
        case "image":
          return <ImageF key={f.id} f={f} value={String(v)} onChange={(x, c) => set(x, c)} />
        case "logo":
          return <LogoF key={f.id} f={f} value={String(v)} onChange={(x, c) => set(x, c)} />
        case "color":
          return <ColorF key={f.id} f={f} value={String(v)} onChange={(x, c) => set(x, c)} />
        case "colorScheme":
          return <SchemeF key={f.id} f={f} value={String(v)} ctx={ctx} onChange={(x) => set(x)} />
        case "checkbox":
          return <CheckboxF key={f.id} f={f} value={v === true} onChange={(x) => set(x)} />
        case "css":
          return <CssF key={f.id} f={f} value={String(v)} onChange={(x, c) => set(x, c)} />
      }
    })}
  </div>
)
