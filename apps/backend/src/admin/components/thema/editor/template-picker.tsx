import { ArrowLeft, ChevronDownMini, ChevronRightMini, DocumentText } from "@medusajs/icons"
import { Button, Input, Popover, Text, clx } from "@medusajs/ui"
import { useMemo, useRef, useState } from "react"
import { TEMPLATES as ALL_TEMPLATES, templateLabel } from "../../../../lib/thema/templates"

// Só entram os modelos que a loja já desenha com o tema. Os outros ainda não têm rota na vitrine.
const WIRED = new Set(["index", "product", "collection", "cart", "checkout", "search", "page"])
const TEMPLATES = ALL_TEMPLATES.filter((t) => WIRED.has(t.key))

interface Item {
  key: string
  resource?: string
  label: string
  hasChildren: boolean
}

const option =
  "txt-compact-small flex h-8 w-full items-center justify-between gap-x-2 rounded px-2 text-left outline-none focus-visible:shadow-borders-focus"

/** Seletor da página que está sendo editada: busca, lista e submenus (Produtos, Coleções, Páginas, Blogs, Posts). */
export const TemplatePicker = ({
  templateKey,
  resource,
  onPick,
}: {
  templateKey: string
  resource?: string
  onPick: (key: string, resource?: string) => void
}) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [sub, setSub] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const current = templateLabel(templateKey, resource)

  const items: Item[] = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("pt-BR")
    if (q) {
      const out: Item[] = []
      for (const t of TEMPLATES) {
        if (t.label.toLocaleLowerCase("pt-BR").includes(q)) {
          out.push({ key: t.key, label: t.label, hasChildren: false })
        }
        for (const c of t.children ?? []) {
          if (c.label.toLocaleLowerCase("pt-BR").includes(q)) {
            out.push({ key: t.key, resource: c.id, label: `${t.label} › ${c.label}`, hasChildren: false })
          }
        }
      }
      return out
    }
    if (sub) {
      const t = TEMPLATES.find((x) => x.key === sub)
      return [
        { key: sub, label: `${t?.label ?? sub} (modelo)`, hasChildren: false },
        ...(t?.children ?? []).map((c) => ({ key: sub, resource: c.id, label: c.label, hasChildren: false })),
      ]
    }
    return TEMPLATES.map((t) => ({ key: t.key, label: t.label, hasChildren: Boolean(t.children?.length) }))
  }, [query, sub])

  const pick = (key: string, res?: string) => {
    onPick(key, res)
    setOpen(false)
  }

  const reset = (next: boolean) => {
    setOpen(next)
    if (next) {
      setQuery("")
      setSub(null)
    }
  }

  return (
    <Popover open={open} onOpenChange={reset}>
      <Popover.Trigger asChild>
        <Button size="small" variant="transparent" aria-label={`Página em edição: ${current}. Trocar de página`}>
          <DocumentText />
          <span className="max-w-[192px] truncate">{current}</span>
          <ChevronDownMini />
        </Button>
      </Popover.Trigger>
      <Popover.Content
        align="center"
        sideOffset={4}
        aria-label="Escolher a página"
        className="flex max-h-[70vh] w-[320px] max-w-[92vw] flex-col gap-y-2 p-2"
      >
        <Input
          type="search"
          size="small"
          aria-label="Pesquisar na loja virtual"
          placeholder="Pesquisar na loja virtual"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              listRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
            }
          }}
        />
        <div
          ref={listRef}
          role="group"
          aria-label="Páginas"
          className="flex min-h-0 flex-col overflow-y-auto"
          onKeyDown={(e) => {
            const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])
            const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
            if (e.key === "ArrowDown" && i < buttons.length - 1) {
              e.preventDefault()
              buttons[i + 1].focus()
            } else if (e.key === "ArrowUp" && i > 0) {
              e.preventDefault()
              buttons[i - 1].focus()
            }
          }}
        >
          {sub && !query ? (
            <button type="button" className={clx(option, "text-ui-fg-subtle")} onClick={() => setSub(null)}>
              <span className="flex items-center gap-x-2">
                <ArrowLeft aria-hidden />
                Voltar
              </span>
            </button>
          ) : null}
          {items.map((it) => {
            const selected = it.key === templateKey && (it.resource ?? undefined) === (resource ?? undefined) && !it.hasChildren
            return (
              <button
                key={`${it.key}/${it.resource ?? ""}`}
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => (it.hasChildren ? setSub(it.key) : pick(it.key, it.resource))}
                className={clx(option, selected ? "bg-ui-bg-base-pressed" : "hover:bg-ui-bg-base-hover")}
              >
                <span className="truncate">{it.label}</span>
                {it.hasChildren ? <ChevronRightMini aria-hidden className="shrink-0" /> : null}
              </button>
            )
          })}
          {items.length === 0 ? (
            <Text size="small" className="text-ui-fg-subtle px-2 py-3">
              Nada encontrado para “{query}”.
            </Text>
          ) : null}
        </div>
      </Popover.Content>
    </Popover>
  )
}
