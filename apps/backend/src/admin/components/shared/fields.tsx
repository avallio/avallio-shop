import { Photo, Plus, Minus, Trash } from "@medusajs/icons"
import {
  Button,
  Checkbox,
  Container,
  Heading,
  Hint,
  IconButton,
  Input,
  Label,
  Select,
  Skeleton,
  Text,
  Textarea,
  clx,
} from "@medusajs/ui"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { isHex } from "../../lib/shared/colors"

export const Section = ({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) => (
  <Container className="divide-y p-0">
    <div className="flex items-center justify-between gap-x-4 px-6 py-4">
      <Heading level="h2">{title}</Heading>
      {action}
    </div>
    <div className="flex flex-col gap-y-4 px-6 py-4">{children}</div>
  </Container>
)

export const FieldGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2">{children}</div>
)

/** Título de um grupo de campos dentro de uma seção. */
export const SubTitle = ({ children }: { children: string }) => (
  <Text size="small" weight="plus" leading="compact">
    {children}
  </Text>
)

export const HelpText = ({ children }: { children: ReactNode }) => (
  <Text size="small" className="text-ui-fg-subtle">
    {children}
  </Text>
)

export const ResetColorsButton = ({ onClick }: { onClick: () => void }) => (
  <Button size="small" variant="transparent" onClick={onClick}>
    Restaurar cores
  </Button>
)

const Field = ({
  label,
  htmlFor,
  optional,
  error,
  footer,
  children,
}: {
  label: string
  htmlFor?: string
  optional?: boolean
  error?: string
  footer?: ReactNode
  children: ReactNode
}) => (
  <div className="flex flex-col gap-y-2">
    <Label htmlFor={htmlFor} size="small" weight="plus">
      {label}
      {optional && (
        <span className="text-ui-fg-muted font-normal"> (opcional)</span>
      )}
    </Label>
    {children}
    {footer && (
      <div className="txt-compact-xsmall text-ui-fg-muted flex justify-between gap-x-2">
        {footer}
      </div>
    )}
    {error && <Hint variant="error">{error}</Hint>}
  </div>
)

export const TextField = ({
  label,
  value,
  onChange,
  error,
  max,
  type,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
  max?: number
  type?: string
  placeholder?: string
}) => {
  const id = useId()
  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      footer={
        max ? (
          <>
            <span>Máximo de {max} caracteres</span>
            <span>
              {value.length}/{max}
            </span>
          </>
        ) : undefined
      }
    >
      <Input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
      />
    </Field>
  )
}

export const TextareaField = ({
  label,
  value,
  onChange,
  max,
  error,
  optional,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  max: number
  error?: string
  optional?: boolean
}) => {
  const id = useId()
  return (
    <Field
      label={label}
      htmlFor={id}
      optional={optional}
      error={error}
      footer={
        <span className="ml-auto">
          {value.length}/{max}
        </span>
      }
    >
      <Textarea
        id={id}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
      />
    </Field>
  )
}

export const ColorField = ({
  label,
  value,
  onChange,
  error,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  error?: string
}) => {
  const id = useId()
  const valid = isHex(value)
  return (
    <Field label={label} htmlFor={id} error={error}>
      <div className="flex items-center gap-x-2">
        <label
          className="shadow-borders-base relative size-8 shrink-0 cursor-pointer overflow-hidden rounded-md"
          style={{ background: valid ? value : "transparent" }}
        >
          <span className="sr-only">Escolher cor: {label}</span>
          <input
            type="color"
            value={valid ? value : "#000000"}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          maxLength={7}
          spellCheck={false}
          aria-invalid={!!error}
          className="w-32 font-mono"
        />
      </div>
    </Field>
  )
}

export const CheckboxField = ({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  hint?: string
}) => {
  const id = useId()
  return (
    <div className="flex items-start gap-x-2">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
        className="mt-0.5"
      />
      <div>
        <Label htmlFor={id} size="small">
          {label}
        </Label>
        {hint && (
          <Text size="xsmall" className="text-ui-fg-subtle mt-0.5">
            {hint}
          </Text>
        )}
      </div>
    </div>
  )
}

export const SelectField = <T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder,
  error,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  placeholder?: string
  error?: string
}) => {
  const id = useId()
  return (
    <Field label={label} htmlFor={id} error={error}>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <Select.Trigger id={id} className="w-full max-w-xs">
          <Select.Value placeholder={placeholder} />
        </Select.Trigger>
        <Select.Content>
          {options.map((o) => (
            <Select.Item key={o.value} value={o.value}>
              {o.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select>
    </Field>
  )
}

export const NumberStepper = ({
  label,
  value,
  onChange,
  min,
  max,
  unit,
  error,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  unit: string
  error?: string
}) => {
  const id = useId()
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  return (
    <Field label={label} htmlFor={id} error={error}>
      <div className="flex items-center gap-x-2">
        <IconButton
          type="button"
          aria-label="Diminuir"
          disabled={value <= min}
          onClick={() => onChange(clamp(value - 1))}
        >
          <Minus />
        </IconButton>
        <Input
          id={id}
          type="number"
          min={min}
          max={max}
          value={Number.isNaN(value) ? "" : value}
          onChange={(e) =>
            onChange(
              e.target.value === "" ? NaN : Math.trunc(Number(e.target.value))
            )
          }
          aria-invalid={!!error}
          className="w-20 text-center"
        />
        <IconButton
          type="button"
          aria-label="Aumentar"
          disabled={value >= max}
          onClick={() => onChange(clamp(value + 1))}
        >
          <Plus />
        </IconButton>
        <Text size="small" className="text-ui-fg-subtle">
          {unit}
        </Text>
      </div>
    </Field>
  )
}

/** Meta de peso do arquivo já codificado (~225 KB). Acima disso, a imagem é reduzida até caber. */
const COMPRESSED_MAX_CHARS = 300_000
const COMPRESS_SIDES = [1600, 1200, 800, 600, 480, 360, 240]
const COMPRESS_QUALITIES = [0.9, 0.8, 0.7, 0.6, 0.5]

/**
 * Reduz a imagem automaticamente: tenta lados menores e qualidade JPEG menor até caber na meta.
 * Mantém PNG (com transparência) quando ele já couber; senão usa JPEG com fundo branco.
 */
const compressImage = (file: File, maxSide: number): Promise<string> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const sides = COMPRESS_SIDES.filter((s) => s <= maxSide)
      if (sides.length === 0) sides.push(maxSide)

      let last = ""
      for (const side of sides) {
        const scale = Math.min(1, side / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("canvas indisponível"))
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        const png = canvas.toDataURL("image/png")
        if (png.length <= COMPRESSED_MAX_CHARS) {
          resolve(png)
          return
        }

        const flat = document.createElement("canvas")
        flat.width = width
        flat.height = height
        const flatCtx = flat.getContext("2d")
        if (!flatCtx) {
          reject(new Error("canvas indisponível"))
          return
        }
        flatCtx.fillStyle = "#FFFFFF"
        flatCtx.fillRect(0, 0, width, height)
        flatCtx.drawImage(canvas, 0, 0)
        for (const quality of COMPRESS_QUALITIES) {
          last = flat.toDataURL("image/jpeg", quality)
          if (last.length <= COMPRESSED_MAX_CHARS) {
            resolve(last)
            return
          }
        }
      }
      // Nenhuma combinação coube na meta: fica com a menor versão gerada.
      resolve(last)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("imagem inválida"))
    }
    img.src = url
  })

export const ImageUpload = ({
  label,
  value,
  onChange,
  maxBytes,
  hint,
  compressTo,
}: {
  label: string
  value: string | null
  onChange: (dataUrl: string | null) => void
  maxBytes: number
  hint: ReactNode
  /** Lado máximo em px: a imagem é reduzida no navegador em vez de recusada por tamanho. */
  compressTo?: number
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>()
  const [over, setOver] = useState(false)

  const take = (file?: File) => {
    if (!file) {
      return
    }
    setError(undefined)
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setError("Envie um arquivo .jpg ou .png.")
      return
    }
    if (compressTo) {
      compressImage(file, compressTo)
        .then(onChange)
        .catch(() => setError("Não foi possível processar a imagem."))
      return
    }
    if (file.size > maxBytes) {
      setError(
        `O arquivo tem ${Math.ceil(file.size / 1024)} KB. O limite é ${Math.floor(maxBytes / 1024)} KB.`
      )
      return
    }
    const reader = new FileReader()
    reader.onload = () => onChange(String(reader.result))
    reader.onerror = () => setError("Não foi possível ler o arquivo.")
    reader.readAsDataURL(file)
  }

  return (
    <Field label={label} error={error} footer={<span>{hint}</span>}>
      <div
        className={clx(
          "relative flex h-32 max-w-sm items-center justify-center rounded-md border border-dashed",
          over
            ? "border-ui-border-interactive bg-ui-bg-component"
            : "border-ui-border-strong bg-ui-bg-component"
        )}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          take(e.dataTransfer.files[0])
        }}
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Logotipo atual da loja"
              className="max-h-24 max-w-[85%] object-contain"
            />
            <IconButton
              type="button"
              size="small"
              aria-label="Remover logotipo"
              className="absolute right-2 top-2"
              onClick={() => {
                onChange(null)
                setError(undefined)
              }}
            >
              <Trash />
            </IconButton>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="txt-compact-small text-ui-fg-subtle flex flex-col items-center gap-y-2 p-4"
          >
            <Photo />
            Arraste a imagem ou clique para escolher
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg"
          hidden
          onChange={(e) => {
            take(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </div>
    </Field>
  )
}

type RichCommand = "bold" | "italic" | "underline"

const RICH_TOOLS: {
  command: RichCommand
  name: string
  glyph: string
  className: string
}[] = [
  { command: "bold", name: "Negrito", glyph: "N", className: "font-bold" },
  { command: "italic", name: "Itálico", glyph: "I", className: "italic" },
  {
    command: "underline",
    name: "Sublinhado",
    glyph: "S",
    className: "underline",
  },
]

/** Editor mínimo: negrito, itálico, sublinhado. O HTML é sanitizado ao salvar. */
export const RichTextMini = ({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (html: string) => void
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const [active, setActive] = useState<Record<RichCommand, boolean>>({
    bold: false,
    italic: false,
    underline: false,
  })

  useEffect(() => {
    if (
      ref.current &&
      ref.current.innerHTML !== value &&
      document.activeElement !== ref.current
    ) {
      ref.current.innerHTML = value
    }
  }, [value])

  const refresh = () =>
    setActive({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    })

  const run = (command: RichCommand) => {
    ref.current?.focus()
    document.execCommand(command)
    onChange(ref.current?.innerHTML ?? "")
    refresh()
  }

  return (
    <Field label={label} htmlFor={id} optional>
      <div className="bg-ui-bg-field shadow-borders-base focus-within:shadow-borders-interactive-with-active rounded-md">
        <div
          role="toolbar"
          aria-label="Formatação"
          className="border-ui-border-base flex gap-x-1 border-b p-1"
        >
          {RICH_TOOLS.map((tool) => (
            <IconButton
              key={tool.command}
              type="button"
              size="small"
              variant="transparent"
              aria-label={tool.name}
              aria-pressed={active[tool.command]}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(tool.command)}
              className={clx(active[tool.command] && "bg-ui-bg-base-pressed")}
            >
              <span className={tool.className}>{tool.glyph}</span>
            </IconButton>
          ))}
        </div>
        <div
          id={id}
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          data-placeholder="Escreva o aviso"
          onInput={() => onChange(ref.current?.innerHTML ?? "")}
          onKeyUp={refresh}
          onMouseUp={refresh}
          className="txt-small empty:before:text-ui-fg-muted min-h-20 px-3 py-2 outline-none empty:before:content-[attr(data-placeholder)]"
        />
      </div>
    </Field>
  )
}

/** Escolha de uma entre poucas opções, em linha (formato dos botões). */
export const OptionGroup = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string; preview?: string }[]
  onChange: (v: T) => void
}) => {
  const id = useId()
  return (
    <div role="radiogroup" aria-labelledby={id} className="flex flex-col gap-y-2">
      <span id={id} className="txt-compact-small-plus">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={clx(
              "txt-compact-small flex w-32 flex-col items-center gap-y-2 rounded-md p-3 outline-none focus-visible:shadow-borders-focus",
              value === o.value
                ? "shadow-borders-interactive-with-active bg-ui-bg-base font-medium"
                : "shadow-borders-base bg-ui-bg-component hover:bg-ui-bg-component-hover"
            )}
          >
            {o.preview !== undefined && (
              <span
                aria-hidden
                className="bg-ui-fg-base h-6 w-20"
                style={{ borderRadius: o.preview }}
              />
            )}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Editor de código simples: área monoespaçada com contador de linhas e caracteres. */
export const CodeEditor = ({
  label,
  value,
  onChange,
  max,
  error,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  max: number
  error?: string
  placeholder?: string
}) => {
  const id = useId()
  const lines = value.split("\n").length
  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      footer={
        <>
          <span>
            {lines} {lines === 1 ? "linha" : "linhas"}
          </span>
          <span>
            {value.length}/{max}
          </span>
        </>
      }
    >
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        rows={10}
        placeholder={placeholder}
        aria-invalid={!!error}
        wrap="off"
        className="font-mono text-xs"
      />
    </Field>
  )
}

/** Barra de ações do formulário. Fica presa ao fim da tela enquanto se rola a página. */
export const FormBar = ({
  dirty,
  saving,
  hasErrors,
  onCancel,
  onSave,
}: {
  dirty: boolean
  saving: boolean
  hasErrors: boolean
  onCancel: () => void
  onSave: () => void
}) => (
  <Container className="sticky bottom-0 z-10 flex justify-end gap-x-2 px-6 py-4">
    <Button
      size="small"
      variant="secondary"
      disabled={!dirty || saving}
      onClick={onCancel}
    >
      Cancelar
    </Button>
    <Button
      size="small"
      disabled={!dirty || hasErrors}
      isLoading={saving}
      onClick={onSave}
    >
      Salvar
    </Button>
  </Container>
)

export const LoadingSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Carregando"
    className="flex flex-col gap-y-3"
  >
    <Skeleton className="h-24 w-full rounded-lg" />
    <Skeleton className="h-64 w-full rounded-lg" />
  </div>
)
