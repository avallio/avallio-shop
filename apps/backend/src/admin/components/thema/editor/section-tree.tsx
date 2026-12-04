import { ArrowDownMini, ArrowUpMini, ChevronDownMini, ChevronRightMini, Eye, EyeSlash, PlusMini, Trash } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import { useState, type DragEvent } from "react"
import { listOf, nodeTitle } from "../../../../lib/thema/ops"
import { blockDef, sectionDef, sectionsAllowedIn } from "../../../../lib/thema/schema"
import type { Block, Group, Ref, Section, Selection, ThemeContent } from "../../../../lib/thema/types"
import { NodeIcon } from "./icons"

const GROUPS: { group: Group; label: string }[] = [
  { group: "header", label: "Cabeçalho" },
  { group: "template", label: "Modelo" },
  { group: "footer", label: "Rodapé" },
]

export interface TreeProps {
  content: ThemeContent
  templateKey: string
  selection: Selection | null
  expanded: Record<string, boolean>
  onSelect: (sel: Selection) => void
  onToggleExpand: (id: string, next: boolean) => void
  onAddSection: (group: Group) => void
  onAddBlock: (sectionId: string) => void
  onToggleHidden: (ref: Ref) => void
  onRemove: (ref: Ref) => void
  onMoveSection: (sectionId: string, toGroup: Group, toIndex: number) => void
  onMoveBlock: (blockId: string, toSectionId: string, toIndex: number) => void
  /** Sobe ou desce um item uma posição (botões da árvore e Alt + setas). */
  onNudge: (ref: Ref, dir: -1 | 1) => void
}

type Drag =
  | { kind: "section"; id: string; type: string }
  | { kind: "block"; id: string; type: string; sectionId: string }
type Over = { id: string; pos: "before" | "after" } | null

export const isExpanded = (s: Section, group: Group, map: Record<string, boolean>): boolean =>
  map[s.id] ?? group === "template"

interface RowProps {
  kind: "section" | "block"
  id: string
  title: string
  icon: string
  selected: boolean
  hidden: boolean
  fixed: boolean
  depth: number
  expandable: boolean
  expanded: boolean
  over: Over
  onToggleExpand: () => void
  onSelect: () => void
  onToggleHidden: () => void
  onRemove: () => void
  /** Sem movimento quando o item é fixo ou já está na ponta da lista. */
  canMoveUp: boolean
  canMoveDown: boolean
  onMoveUp: () => void
  onMoveDown: () => void
  onDragStart: (e: DragEvent) => void
  onDragEnd: () => void
  onDragOver: (e: DragEvent, rect: DOMRect) => void
  onDrop: (e: DragEvent) => void
}

const actionBtn =
  "hover:bg-ui-bg-base-hover inline-flex size-7 items-center justify-center rounded outline-none focus-visible:shadow-borders-focus disabled:opacity-40"

const Row = (p: RowProps) => {
  const indicator =
    p.over?.id === p.id
      ? p.over.pos === "before"
        ? "shadow-[inset_0_2px_0_var(--bg-interactive)]"
        : "shadow-[inset_0_-2px_0_var(--bg-interactive)]"
      : ""
  return (
    <div
      data-row={p.title}
      data-kind={p.kind}
      draggable={!p.fixed}
      onDragStart={p.onDragStart}
      onDragEnd={p.onDragEnd}
      onDragOver={(e) => p.onDragOver(e, e.currentTarget.getBoundingClientRect())}
      onDrop={p.onDrop}
      className={clx(
        "group relative flex items-center gap-x-1 rounded-md pr-1",
        p.selected
          ? "bg-ui-bg-interactive text-ui-fg-on-color"
          : p.hidden
            ? "text-ui-fg-subtle hover:bg-ui-bg-base-hover"
            : "text-ui-fg-base hover:bg-ui-bg-base-hover",
        indicator
      )}
      style={{ paddingLeft: `${4 + p.depth * 20}px` }}
    >
      <span aria-hidden className={clx("inline-flex size-4 shrink-0 select-none justify-center", p.fixed ? "" : "cursor-grab opacity-0 group-hover:opacity-60")}>
        {p.fixed ? null : "⋮"}
      </span>
      {p.expandable ? (
        <button
          type="button"
          aria-expanded={p.expanded}
          aria-label={`${p.expanded ? "Recolher" : "Expandir"} ${p.title}`}
          onClick={p.onToggleExpand}
          className={actionBtn}
        >
          {p.expanded ? <ChevronDownMini /> : <ChevronRightMini />}
        </button>
      ) : (
        <span aria-hidden className="inline-block size-6 shrink-0" />
      )}
      <NodeIcon name={p.icon} className="size-4 shrink-0" />
      <button
        type="button"
        onClick={p.onSelect}
        aria-current={p.selected ? "true" : undefined}
        title={p.title}
        className="txt-compact-small h-[30px] min-w-0 flex-1 truncate rounded text-left outline-none focus-visible:shadow-borders-focus"
      >
        {p.title}
        {p.hidden ? <span className="sr-only"> (oculto)</span> : null}
      </button>
      {p.hidden ? <EyeSlash aria-hidden className="size-4 shrink-0" /> : null}
      {p.fixed ? null : (
        // No mouse aparecem ao passar o cursor ou focar; no toque (sem hover) ficam sempre visíveis.
        <span className="hidden shrink-0 items-center group-focus-within:flex group-hover:flex [@media(hover:none)]:flex">
          <button type="button" className={actionBtn} aria-label={`Mover ${p.title} para cima`} disabled={!p.canMoveUp} onClick={p.onMoveUp}>
            <ArrowUpMini aria-hidden />
          </button>
          <button type="button" className={actionBtn} aria-label={`Mover ${p.title} para baixo`} disabled={!p.canMoveDown} onClick={p.onMoveDown}>
            <ArrowDownMini aria-hidden />
          </button>
          <button type="button" className={actionBtn} aria-label={`${p.hidden ? "Exibir" : "Ocultar"} ${p.title}`} onClick={p.onToggleHidden}>
            {p.hidden ? <Eye aria-hidden /> : <EyeSlash aria-hidden />}
          </button>
          <button type="button" className={actionBtn} aria-label={`Remover ${p.title}`} onClick={p.onRemove}>
            <Trash aria-hidden />
          </button>
        </span>
      )}
    </div>
  )
}

const addBtn =
  "txt-compact-small text-ui-fg-interactive hover:bg-ui-bg-base-hover flex h-[30px] items-center gap-x-2 rounded-md pr-2 text-left outline-none focus-visible:shadow-borders-focus"

export const SectionTree = (props: TreeProps) => {
  const { content, templateKey, selection } = props
  const [drag, setDrag] = useState<Drag | null>(null)
  const [over, setOver] = useState<Over>(null)
  const clear = () => {
    setDrag(null)
    setOver(null)
  }

  const sectionDrop = (group: Group, list: Section[], index: number) => ({
    onDragOver: (e: DragEvent, rect: DOMRect) => {
      if (drag?.kind !== "section") {
        return
      }
      const def = sectionDef(drag.type)
      if (!def || def.fixed || !def.allowedIn.includes(group)) {
        return // lugar não permitido: o item volta
      }
      e.preventDefault()
      e.dataTransfer.dropEffect = "move"
      const pos = e.clientY - rect.top > rect.height / 2 ? "after" : "before"
      if (over?.id !== list[index].id || over.pos !== pos) {
        setOver({ id: list[index].id, pos })
      }
    },
    onDrop: (e: DragEvent) => {
      if (drag?.kind !== "section" || !over) {
        return
      }
      e.preventDefault()
      props.onMoveSection(drag.id, group, index + (over.pos === "after" ? 1 : 0))
      clear()
    },
  })

  const blockDrop = (section: Section, index: number) => ({
    onDragOver: (e: DragEvent, rect: DOMRect) => {
      if (drag?.kind !== "block") {
        return
      }
      const rule = sectionDef(section.type)?.blocks
      if (!rule || !rule.types.includes(drag.type)) {
        return
      }
      if (drag.sectionId !== section.id && section.blocks.length >= rule.max) {
        return
      }
      e.preventDefault()
      e.dataTransfer.dropEffect = "move"
      const pos = e.clientY - rect.top > rect.height / 2 ? "after" : "before"
      const id = section.blocks[index].id
      if (over?.id !== id || over.pos !== pos) {
        setOver({ id, pos })
      }
    },
    onDrop: (e: DragEvent) => {
      if (drag?.kind !== "block" || !over) {
        return
      }
      e.preventDefault()
      props.onMoveBlock(drag.id, section.id, index + (over.pos === "after" ? 1 : 0))
      clear()
    },
  })

  const renderBlock = (section: Section, block: Block, index: number) => {
    const bdef = blockDef(block.type)
    const title = nodeTitle(block, "block")
    const drop = blockDrop(section, index)
    return (
      <Row
        key={block.id}
        kind="block"
        id={block.id}
        title={title}
        icon={bdef?.icon ?? "file"}
        selected={selection?.blockId === block.id}
        hidden={block.hidden}
        fixed={false}
        depth={3}
        expandable={false}
        expanded={false}
        over={over}
        onToggleExpand={() => undefined}
        onSelect={() => props.onSelect({ sectionId: section.id, blockId: block.id })}
        onToggleHidden={() => props.onToggleHidden({ sectionId: section.id, blockId: block.id })}
        onRemove={() => props.onRemove({ sectionId: section.id, blockId: block.id })}
        canMoveUp={index > 0}
        canMoveDown={index < section.blocks.length - 1}
        onMoveUp={() => props.onNudge({ sectionId: section.id, blockId: block.id }, -1)}
        onMoveDown={() => props.onNudge({ sectionId: section.id, blockId: block.id }, 1)}
        onDragStart={(e) => {
          e.stopPropagation()
          e.dataTransfer.effectAllowed = "move"
          e.dataTransfer.setData("text/plain", block.id)
          setDrag({ kind: "block", id: block.id, type: block.type, sectionId: section.id })
        }}
        onDragEnd={clear}
        {...drop}
      />
    )
  }

  const renderSection = (group: Group, list: Section[], section: Section, index: number) => {
    const def = sectionDef(section.type)
    const title = nodeTitle(section, "section")
    const open = isExpanded(section, group, props.expanded)
    const canHaveBlocks = Boolean(def?.blocks)
    const drop = sectionDrop(group, list, index)
    const selectedSection = selection?.sectionId === section.id && !selection.blockId
    return (
      <li key={section.id}>
        <Row
          kind="section"
          id={section.id}
          title={title}
          icon={def?.icon ?? "file"}
          selected={selectedSection}
          hidden={section.hidden}
          fixed={Boolean(def?.fixed)}
          depth={0}
          expandable={canHaveBlocks}
          expanded={open}
          over={over}
          onToggleExpand={() => props.onToggleExpand(section.id, !open)}
          onSelect={() => {
            props.onSelect({ sectionId: section.id })
            if (canHaveBlocks && !open) {
              props.onToggleExpand(section.id, true)
            }
          }}
          onToggleHidden={() => props.onToggleHidden({ sectionId: section.id })}
          onRemove={() => props.onRemove({ sectionId: section.id })}
          canMoveUp={index > 0}
          canMoveDown={index < list.length - 1}
          onMoveUp={() => props.onNudge({ sectionId: section.id }, -1)}
          onMoveDown={() => props.onNudge({ sectionId: section.id }, 1)}
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move"
            e.dataTransfer.setData("text/plain", section.id)
            setDrag({ kind: "section", id: section.id, type: section.type })
          }}
          onDragEnd={clear}
          {...drop}
        />
        {canHaveBlocks && open ? (
          <div className="flex flex-col">
            {section.blocks.map((b, i) => renderBlock(section, b, i))}
            {section.blocks.length < (def?.blocks?.max ?? 0) ? (
              <button type="button" onClick={() => props.onAddBlock(section.id)} style={{ paddingLeft: "64px" }} className={addBtn}>
                <PlusMini aria-hidden />
                Adicionar bloco
                <span className="sr-only"> em {title}</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </li>
    )
  }

  return (
    <div className="flex flex-col gap-y-3 pb-4">
      {GROUPS.map(({ group, label }) => {
        const list = listOf(content, templateKey, group)
        const canAdd = sectionsAllowedIn(group).length > 0
        return (
          <section key={group} aria-label={label} className="flex flex-col gap-y-1 px-2">
            <h3 className="txt-compact-small-plus px-1 pt-2">{label}</h3>
            {list.length === 0 ? <p className="txt-compact-small text-ui-fg-subtle px-1">Nenhuma seção aqui ainda.</p> : null}
            <ul className="m-0 flex list-none flex-col p-0">{list.map((s, i) => renderSection(group, list, s, i))}</ul>
            {canAdd ? (
              <button type="button" onClick={() => props.onAddSection(group)} className={clx(addBtn, "px-1")}>
                <PlusMini aria-hidden />
                Adicionar seção
                <span className="sr-only"> em {label}</span>
              </button>
            ) : null}
          </section>
        )
      })}
    </div>
  )
}
