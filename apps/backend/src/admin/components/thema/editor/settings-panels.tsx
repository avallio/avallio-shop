import {
  ArrowDownMini,
  ArrowUpMini,
  ChevronDownMini,
  ChevronRightMini,
  EllipsisHorizontal,
  Eye,
  EyeSlash,
  SquaresPlus,
  Trash,
  XMark,
} from "@medusajs/icons"
import { DropdownMenu, IconButton, Input, Text } from "@medusajs/ui"
import { useState } from "react"
import { locate, locateBlock, nodeTitle } from "../../../../lib/thema/ops"
import { SETTINGS_GROUPS, blockDef, isValueField, sectionDef } from "../../../../lib/thema/schema"
import type { Field, Ref, Selection, SettingsGroupDef, ThemeContent, Value } from "../../../../lib/thema/types"
import { FieldList } from "./fields"

interface PanelProps {
  content: ThemeContent
  templateKey: string
  selection: Selection
  onClose: () => void
  onChange: (ref: Ref, key: string, value: Value, coalesce: boolean) => void
  onEditSchemes: () => void
  onDuplicate: (ref: Ref) => void
  onToggleHidden: (ref: Ref) => void
  onRemove: (ref: Ref) => void
  onNudge: (ref: Ref, dir: -1 | 1) => void
}

/** Painel direito: configurações da seção ou do bloco selecionado. */
export const SettingsPanel = (p: PanelProps) => {
  const sec = locate(p.content, p.templateKey, p.selection.sectionId)
  const blk = p.selection.blockId ? locateBlock(p.content, p.templateKey, p.selection.blockId) : null
  if (!sec || (p.selection.blockId && !blk)) {
    return null
  }

  const section = sec.section
  const ref: Ref = { sectionId: section.id, blockId: blk?.block.id }
  const node = blk ? blk.block : section
  const kind = blk ? "block" : "section"
  const title = nodeTitle(node, kind)
  const sdef = sectionDef(section.type)
  const fixed = !blk && Boolean(sdef?.fixed)
  const fields = blk ? (blockDef(blk.block.type)?.fields ?? []) : (sdef?.fields ?? [])
  const noun = blk ? "bloco" : "seção"

  return (
    <section aria-label={`Configurações: ${title}`} className="flex h-full min-h-0 flex-col">
      <header className="border-ui-border-base flex items-center gap-x-1 border-b px-3 py-2">
        <h2 className="txt-compact-small-plus min-w-0 flex-1 truncate" title={title}>
          {title}
        </h2>
        <DropdownMenu>
          <DropdownMenu.Trigger asChild>
            <IconButton size="small" variant="transparent" aria-label={`Mais ações de ${title}`}>
              <EllipsisHorizontal />
            </IconButton>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end">
            <DropdownMenu.Item className="gap-x-2" disabled={fixed} onClick={() => p.onDuplicate(ref)}>
              <SquaresPlus />
              Duplicar
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" disabled={fixed} onClick={() => p.onToggleHidden(ref)}>
              {node.hidden ? <Eye /> : <EyeSlash />}
              {node.hidden ? "Exibir" : "Ocultar"}
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" disabled={fixed} onClick={() => p.onNudge(ref, -1)}>
              <ArrowUpMini />
              Mover para cima
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" disabled={fixed} onClick={() => p.onNudge(ref, 1)}>
              <ArrowDownMini />
              Mover para baixo
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item className="text-ui-fg-error gap-x-2" disabled={fixed} onClick={() => p.onRemove(ref)}>
              <Trash />
              Remover
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu>
        <IconButton size="small" variant="transparent" aria-label="Fechar configurações" onClick={p.onClose}>
          <XMark />
        </IconButton>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {fixed ? (
          <Text size="small" className="text-ui-fg-subtle mb-3">
            Esta seção faz parte da estrutura do tema e não pode ser removida, ocultada nem movida.
          </Text>
        ) : null}
        {node.hidden ? (
          <Text size="small" className="text-ui-fg-subtle mb-3">
            Este item está oculto e não aparece na loja.
          </Text>
        ) : null}
        <FieldList
          fields={fields}
          values={node.settings}
          onChange={(id, value, coalesce) => p.onChange(ref, id, value, coalesce)}
          ctx={{ schemes: p.content.colorSchemes, onEditSchemes: p.onEditSchemes, menus: p.content.menus }}
        />
      </div>

      {fixed ? null : (
        <footer className="border-ui-border-base border-t px-3 py-2">
          <button
            type="button"
            onClick={() => p.onRemove(ref)}
            className="txt-compact-small text-ui-fg-error flex h-8 items-center gap-x-2 rounded outline-none focus-visible:shadow-borders-focus"
          >
            <Trash aria-hidden />
            Remover {noun}
          </button>
        </footer>
      )}
    </section>
  )
}

/** Painel esquerdo no modo "Configurações gerais": grupos recolhíveis com os campos globais. */
export const ThemeSettingsPanel = ({
  content,
  onChange,
  onEditSchemes,
}: {
  content: ThemeContent
  onChange: (key: string, value: Value, coalesce: boolean) => void
  onEditSchemes: () => void
}) => {
  // Sem busca, o primeiro grupo começa aberto. Com busca, mostra só os campos cujo nome bate (ou todos, se o nome do grupo bater).
  const [open, setOpen] = useState<Record<string, boolean>>({ logo: true })
  const [query, setQuery] = useState("")
  const term = query.trim().toLocaleLowerCase("pt-BR")
  const hits = (text: string) => text.toLocaleLowerCase("pt-BR").includes(term)
  const fieldsFor = (g: SettingsGroupDef): Field[] => {
    if (!term) return g.fields
    if (hits(g.label)) return g.fields.filter(isValueField)
    return g.fields.filter((f) => isValueField(f) && hits(f.label))
  }
  const groups = SETTINGS_GROUPS.filter((g) => !g.visibleWhen || content.settings[g.visibleWhen.field] === g.visibleWhen.equals).filter(
    (g) => fieldsFor(g).some(isValueField)
  )
  return (
    <section aria-label="Configurações gerais" className="flex h-full min-h-0 flex-col">
      <h2 className="txt-compact-small-plus border-ui-border-base border-b px-3 py-2">Configurações gerais</h2>
      <div className="border-ui-border-base border-b px-3 py-2">
        <Input
          type="search"
          size="small"
          aria-label="Buscar nas configurações gerais"
          placeholder="Buscar configuração"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
        {groups.map((g) => {
          const isOpen = term ? true : open[g.id] === true
          return (
            <li
              key={g.id}
              id={`grp-li-${g.id}`}
              className="border-ui-border-base border-b"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`grp-${g.id}`}
                onClick={() => setOpen((o) => ({ ...o, [g.id]: !isOpen }))}
                className="txt-compact-small hover:bg-ui-bg-base-hover flex h-8 w-full items-center justify-between px-3 text-left outline-none focus-visible:shadow-borders-focus"
              >
                {g.label}
                {isOpen ? <ChevronDownMini aria-hidden /> : <ChevronRightMini aria-hidden />}
              </button>
              {isOpen ? (
                <div id={`grp-${g.id}`} className="px-3 pt-1 pb-4">
                  <FieldList
                    fields={fieldsFor(g)}
                    values={content.settings}
                    onChange={(id, value, coalesce) => onChange(id, value, coalesce)}
                    ctx={{ schemes: content.colorSchemes, onEditSchemes, menus: content.menus }}
                  />
                </div>
              ) : null}
            </li>
          )
        })}
        {groups.length === 0 ? (
          <li className="txt-compact-small text-ui-fg-subtle px-3 py-4">Nenhuma configuração encontrada para “{query.trim()}”.</li>
        ) : null}
      </ul>
    </section>
  )
}
