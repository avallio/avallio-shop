import { Plus, Trash } from "@medusajs/icons"
import { Button, Drawer, Hint, Input, Label, Prompt, Text } from "@medusajs/ui"
import { useState, type ReactNode } from "react"
import { OpError, schemeInUse } from "../../../../lib/thema/ops"
import { COPY_LABELS, DEFAULT_COPY } from "../../../../lib/thema/schema"
import { SHORTCUTS } from "../../../../lib/thema/shortcuts"
import type { ColorScheme, ThemeContent } from "../../../../lib/thema/types"
import { NodeIcon } from "./icons"

const HEX = /^#[0-9a-fA-F]{6}$/

const Shell = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}) => (
  <Drawer open={open} onOpenChange={onOpenChange}>
    <Drawer.Content>
      <Drawer.Header>
        <Drawer.Title>{title}</Drawer.Title>
        <Drawer.Description>{description}</Drawer.Description>
      </Drawer.Header>
      <Drawer.Body className="overflow-y-auto">{children}</Drawer.Body>
      {footer ? <Drawer.Footer>{footer}</Drawer.Footer> : null}
    </Drawer.Content>
  </Drawer>
)

/** Escolher o tipo de seção ou de bloco a inserir. */
export const AddPicker = ({
  open,
  onOpenChange,
  title,
  options,
  onPick,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  options: { type: string; label: string; description: string; icon: string }[]
  onPick: (type: string) => void
}) => (
  <Shell open={open} onOpenChange={onOpenChange} title={title} description="Escolha o que quer inserir. Dá para desfazer em seguida.">
    <ul className="flex flex-col gap-y-1" aria-label={title}>
      {options.map((o) => (
        <li key={o.type}>
          <button
            type="button"
            onClick={() => onPick(o.type)}
            className="hover:bg-ui-bg-base-hover flex w-full items-start gap-x-3 rounded-md p-2 text-left outline-none focus-visible:shadow-borders-focus"
          >
            <span className="text-ui-fg-subtle mt-0.5">
              <NodeIcon name={o.icon} />
            </span>
            <span className="flex flex-col">
              <span className="txt-compact-small-plus">{o.label}</span>
              {o.description ? (
                <Text size="small" className="text-ui-fg-subtle">
                  {o.description}
                </Text>
              ) : null}
            </span>
          </button>
        </li>
      ))}
    </ul>
  </Shell>
)

export const ShortcutsDialog = ({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) => (
  <Shell open={open} onOpenChange={onOpenChange} title="Atalhos do teclado" description="No Mac, use ⌘ no lugar de Ctrl.">
    <div className="flex flex-col gap-y-4">
      {SHORTCUTS.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h3 className="txt-compact-small-plus mb-1">{g.title}</h3>
          <dl className="m-0 flex flex-col">
            {g.items.map((i) => (
              <div key={i.keys} className="border-ui-border-base txt-compact-small flex items-start justify-between gap-x-4 border-t py-2">
                <dt>{i.action}</dt>
                <dd className="text-ui-fg-subtle m-0 shrink-0 font-mono">{i.keys}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  </Shell>
)

export const CopyDialog = ({
  open,
  onOpenChange,
  copy,
  onChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  copy: Record<string, string>
  onChange: (key: string, value: string) => void
}) => (
  <Shell
    open={open}
    onOpenChange={onOpenChange}
    title="Conteúdo padrão do tema"
    description="Textos que o tema usa em vários lugares. As mudanças entram no histórico e valem só depois de salvar."
    footer={
      <Button size="small" onClick={() => onOpenChange(false)}>
        Pronto
      </Button>
    }
  >
    <div className="flex flex-col gap-y-3">
      {Object.keys(DEFAULT_COPY).map((k) => (
        <div key={k} className="flex flex-col gap-y-1.5">
          <Label htmlFor={`copy-${k}`} size="small" weight="plus">
            {COPY_LABELS[k]}
          </Label>
          <Input
            id={`copy-${k}`}
            type="text"
            size="small"
            value={copy[k] ?? ""}
            maxLength={60}
            aria-invalid={(copy[k] ?? "").trim() === "" ? true : undefined}
            onChange={(e) => onChange(k, e.target.value)}
          />
        </div>
      ))}
    </div>
  </Shell>
)

const COLOR_KEYS: { key: keyof Omit<ColorScheme, "id" | "name">; label: string }[] = [
  { key: "bg", label: "Fundo" },
  { key: "text", label: "Texto" },
  { key: "accent", label: "Destaque" },
  { key: "buttonBg", label: "Fundo do botão" },
  { key: "buttonText", label: "Texto do botão" },
]

export const SchemeDialog = ({
  open,
  onOpenChange,
  content: c,
  onUpsert,
  onRemove,
  newId,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  content: ThemeContent
  onUpsert: (s: ColorScheme, coalesce: boolean) => void
  onRemove: (id: string) => void
  newId: () => string
}) => {
  const [pickedId, setPickedId] = useState<string | null>(null)
  const picked = c.colorSchemes.find((s) => s.id === pickedId) ?? c.colorSchemes[0]
  const [error, setError] = useState<string | null>(null)
  const inUse = schemeInUse(c, picked.id)

  const add = () => {
    if (c.colorSchemes.length >= 8) {
      setError("No máximo 8 esquemas de cores.")
      return
    }
    try {
      const id = `esq-${newId().slice(0, 8)}`
      onUpsert({ ...picked, id, name: `Esquema ${c.colorSchemes.length + 1}` }, false)
      setPickedId(id)
      setError(null)
    } catch (e) {
      setError(e instanceof OpError ? "No máximo 8 esquemas de cores." : "Não foi possível criar o esquema.")
    }
  }

  const remove = () => {
    try {
      onRemove(picked.id)
      setPickedId(null)
      setError(null)
    } catch (e) {
      setError(
        e instanceof OpError && e.code === "in_use"
          ? "Este esquema está em uso. Troque-o nas seções antes de remover."
          : "Não dá para remover o último esquema."
      )
    }
  }

  return (
    <Shell
      open={open}
      onOpenChange={onOpenChange}
      title="Esquemas de cores"
      description="Cada seção escolhe um esquema. Mudar um esquema muda todas as seções que o usam."
      footer={
        <Button size="small" onClick={() => onOpenChange(false)}>
          Pronto
        </Button>
      }
    >
      <div className="flex flex-col gap-y-4">
        <ul className="flex flex-col gap-y-1" aria-label="Esquemas">
          {c.colorSchemes.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={s.id === picked.id}
                onClick={() => {
                  setPickedId(s.id)
                  setError(null)
                }}
                className={`txt-compact-small flex w-full items-center gap-x-2 rounded-md px-2 py-2 text-left outline-none focus-visible:shadow-borders-focus ${
                  s.id === picked.id ? "bg-ui-bg-base-pressed" : "hover:bg-ui-bg-base-hover"
                }`}
              >
                <span
                  aria-hidden
                  className="border-ui-border-strong inline-flex size-6 items-center justify-center rounded border text-xs font-semibold"
                  style={{ background: s.bg, color: s.text }}
                >
                  Aa
                </span>
                {s.name}
              </button>
            </li>
          ))}
          <li>
            <Button size="small" variant="secondary" onClick={add} className="w-full">
              <Plus />
              Novo esquema
            </Button>
          </li>
        </ul>

        <div className="flex flex-col gap-y-3" role="group" aria-label={`Editar ${picked.name}`}>
          <div className="flex flex-col gap-y-1.5">
            <Label htmlFor="scheme-name" size="small" weight="plus">
              Nome
            </Label>
            <Input
              id="scheme-name"
              type="text"
              size="small"
              value={picked.name}
              maxLength={30}
              aria-invalid={picked.name.trim() === "" ? true : undefined}
              onChange={(e) => onUpsert({ ...picked, name: e.target.value }, true)}
            />
          </div>
          {COLOR_KEYS.map(({ key, label }) => {
            const v = picked[key]
            const ok = HEX.test(v)
            return (
              <div key={key} className="flex flex-col gap-y-1.5">
                <Label htmlFor={`scheme-${key}`} size="small" weight="plus">
                  {label}
                </Label>
                <div className="flex gap-x-2">
                  <input
                    type="color"
                    aria-label={`${label}, seletor de cor`}
                    value={ok ? v : "#000000"}
                    onChange={(e) => onUpsert({ ...picked, [key]: e.target.value }, true)}
                    className="bg-ui-bg-field shadow-borders-base h-8 w-8 shrink-0 cursor-pointer rounded-md p-1"
                  />
                  <Input
                    id={`scheme-${key}`}
                    type="text"
                    size="small"
                    value={v}
                    maxLength={7}
                    className="font-mono"
                    aria-invalid={ok ? undefined : true}
                    onChange={(e) => onUpsert({ ...picked, [key]: e.target.value }, true)}
                  />
                </div>
              </div>
            )
          })}
          {error ? (
            <Hint variant="error" role="alert">
              {error}
            </Hint>
          ) : null}
          <div className="flex items-center justify-between gap-x-2">
            <Button
              size="small"
              variant="danger"
              onClick={remove}
              disabled={c.colorSchemes.length <= 1}
              aria-describedby={inUse ? "scheme-use" : undefined}
            >
              <Trash />
              Remover esquema
            </Button>
            {inUse ? (
              <span id="scheme-use" className="txt-compact-xsmall text-ui-fg-muted">
                Em uso
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Shell>
  )
}

/** Confirmação simples. O foco inicial fica em "Cancelar" (comportamento do Prompt). */
export const ConfirmPrompt = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  variant = "confirmation",
  onConfirm,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description: ReactNode
  confirmLabel: string
  variant?: "confirmation" | "danger"
  onConfirm: () => void
}) => (
  <Prompt open={open} variant={variant} onOpenChange={onOpenChange}>
    <Prompt.Content>
      <Prompt.Header>
        <Prompt.Title>{title}</Prompt.Title>
        <Prompt.Description>{description}</Prompt.Description>
      </Prompt.Header>
      <Prompt.Footer>
        <Prompt.Cancel>Cancelar</Prompt.Cancel>
        <Prompt.Action onClick={onConfirm}>{confirmLabel}</Prompt.Action>
      </Prompt.Footer>
    </Prompt.Content>
  </Prompt>
)

/** Três saídas, como no conflito de versão: cancelar, recarregar ou salvar mesmo assim. */
export const ThreeWayPrompt = ({
  open,
  onOpenChange,
  title,
  description,
  actions,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description: ReactNode
  actions: { label: string; variant?: "secondary" | "danger" | "primary"; onClick: () => void; loading?: boolean }[]
}) => (
  <Prompt open={open} onOpenChange={onOpenChange}>
    <Prompt.Content>
      <Prompt.Header>
        <Prompt.Title>{title}</Prompt.Title>
        <Prompt.Description>{description}</Prompt.Description>
      </Prompt.Header>
      <Prompt.Footer>
        {actions.map((a) => (
          <Button key={a.label} size="small" variant={a.variant ?? "secondary"} isLoading={a.loading} onClick={a.onClick}>
            {a.label}
          </Button>
        ))}
      </Prompt.Footer>
    </Prompt.Content>
  </Prompt>
)
