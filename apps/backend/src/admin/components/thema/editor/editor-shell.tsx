import { toast } from "@medusajs/ui"
import { useEffect, useMemo, useReducer, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { historyReducer, initHistory, isDirty } from "../../../../lib/thema/history"
import {
  addBlock,
  addSection,
  createBlock,
  createSection,
  duplicateNode,
  listOf,
  locate,
  locateBlock,
  moveBlock,
  moveSection,
  nodeTitle,
  nudge,
  removeNode,
  removeScheme,
  setCopy,
  setSetting,
  setThemeSetting,
  toggleHidden,
  uid,
  upsertScheme,
} from "../../../../lib/thema/ops"
import { BLOCK_DEFS, sectionDef, sectionsAllowedIn } from "../../../../lib/thema/schema"
import { templateLabel } from "../../../../lib/thema/templates"
import type { ColorScheme, Group, Ref, Selection, ThemeContent, Value } from "../../../../lib/thema/types"
import { validateContent } from "../../../../lib/thema/validate"
import { STOREFRONT_URL, ThemaError, errorText, newPreviewToken, themaApi } from "../../../lib/thema/api"
import { downloadThemeJson, downloadThemeZip } from "../../../lib/thema/zip"
import { LivePreviewFrame } from "./preview/live-preview-frame"
import { AddPicker, ConfirmPrompt, CopyDialog, SchemeDialog, ShortcutsDialog, ThreeWayPrompt } from "./dialogs"
import { PreviewFrame } from "./preview/preview-frame"
import type { PreviewCtx } from "./preview/theme-preview"
import { SectionTree, isExpanded } from "./section-tree"
import { SettingsPanel, ThemeSettingsPanel } from "./settings-panels"
import { TopBar, type LeftPanel } from "./top-bar"

interface Props {
  themeId: string
  themeName: string
  initialRole: "main" | "unpublished"
  initialContent: ThemeContent
  initial: { template: string; resource?: string; sectionId?: string; blockId?: string; panel: "sections" | "settings" }
}

type Dialog =
  | null
  | { t: "add-section"; group: Group }
  | { t: "add-block"; sectionId: string }
  | { t: "schemes" }
  | { t: "copy" }
  | { t: "shortcuts" }
  | { t: "leave"; to: string }
  | { t: "conflict" }
  | { t: "publish" }

const GROUPS: Group[] = ["header", "template", "footer"]

export const EditorShell = ({ themeId, themeName, initialRole, initialContent, initial }: Props) => {
  const navigate = useNavigate()
  const [, setSearchParams] = useSearchParams()
  const setParamsRef = useRef(setSearchParams)
  setParamsRef.current = setSearchParams

  const [h, dispatch] = useReducer(historyReducer, initialContent, initHistory)
  const content = h.present
  const dirty = isDirty(h)
  const validation = useMemo(() => validateContent(content), [content])

  const [baseVersion, setBaseVersion] = useState(initialContent.version)
  const [role, setRole] = useState(initialRole)
  const [templateKey, setTemplateKey] = useState(initial.template)
  const [resource, setResource] = useState<string | undefined>(initial.resource)
  const [selection, setSelection] = useState<Selection | null>(
    initial.sectionId ? { sectionId: initial.sectionId, blockId: initial.blockId } : null
  )
  const [panel, setPanel] = useState<LeftPanel>(initial.panel)
  const [inspector, setInspector] = useState(true)
  const [mobile, setMobile] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [dialog, setDialog] = useState<Dialog>(null)
  const [scrollTo, setScrollTo] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)

  // ---- prévia ao vivo: a loja de verdade desenha o rascunho (só a página inicial, que é o que a vitrine desenha) ----
  const previewToken = useRef(newPreviewToken())
  const [previewVersion, setPreviewVersion] = useState(0)
  const [previewError, setPreviewError] = useState(false)
  const live = Boolean(STOREFRONT_URL) && templateKey === "index" && !previewError
  useEffect(() => {
    if (!live || !validation.ok) {
      return
    }
    const timer = setTimeout(() => {
      themaApi
        .savePreview(previewToken.current, validation.content)
        .then(() => setPreviewVersion((v) => v + 1))
        .catch(() => setPreviewError(true)) // sem rascunho na loja, vale a prévia desenhada pelo painel
    }, 400)
    return () => clearTimeout(timer)
  }, [live, validation])

  // Seleção que ainda existe (desfazer pode ter removido o item).
  const sel = useMemo(() => {
    if (!selection) {
      return null
    }
    if (!locate(content, templateKey, selection.sectionId)) {
      return null
    }
    if (selection.blockId && !locateBlock(content, templateKey, selection.blockId)) {
      return { sectionId: selection.sectionId }
    }
    return selection
  }, [selection, content, templateKey])

  const apply = (fn: (c: ThemeContent) => ThemeContent, coalesceKey?: string) =>
    dispatch({ type: "update", fn, coalesceKey })
  const tpl = templateKey

  const select = (s: Selection | null) => {
    setSelection(s)
    if (s) {
      setScrollTo(s.sectionId)
    }
  }

  // ---- endereço: guarda onde o editor está ----
  useEffect(() => {
    const p = new URLSearchParams()
    if (templateKey !== "index") {
      p.set("template", templateKey)
    }
    if (resource) {
      p.set("resource", resource)
    }
    if (sel) {
      p.set("section", sel.sectionId)
    }
    if (sel?.blockId) {
      p.set("block", sel.blockId)
    }
    if (panel === "settings") {
      p.set("panel", "settings")
    }
    setParamsRef.current(p, { replace: true })
  }, [templateKey, resource, sel, panel])

  // ---- aviso ao fechar a aba com alterações não salvas ----
  useEffect(() => {
    if (!dirty) {
      return
    }
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  // ---- ações sobre o conteúdo ----
  const addSectionOf = (group: Group, type: string) => {
    const id = uid()
    const section = createSection(type, id, uid)
    apply((c) => addSection(c, tpl, group, section))
    select({ sectionId: id })
    setExpanded((e) => ({ ...e, [id]: true }))
    setDialog(null)
  }

  const addBlockTo = (sectionId: string, type: string) => {
    const id = uid()
    const block = createBlock(type, id)
    apply((c) => addBlock(c, tpl, sectionId, block))
    select({ sectionId, blockId: id })
    setExpanded((e) => ({ ...e, [sectionId]: true }))
    setDialog(null)
  }

  const requestAddBlock = (sectionId: string) => {
    const s = locate(content, tpl, sectionId)?.section
    const types = s ? (sectionDef(s.type)?.blocks?.types ?? []) : []
    if (types.length === 1) {
      addBlockTo(sectionId, types[0])
    } else if (types.length > 1) {
      setDialog({ t: "add-block", sectionId })
    }
  }

  const remove = (ref: Ref) => {
    const noun = ref.blockId ? "Bloco removido" : "Seção removida"
    apply((c) => removeNode(c, tpl, ref))
    if (sel) {
      if (ref.blockId && sel.blockId === ref.blockId) {
        setSelection({ sectionId: ref.sectionId })
      } else if (!ref.blockId && sel.sectionId === ref.sectionId) {
        setSelection(null)
      }
    }
    toast.success(`${noun}. Use Ctrl+Z para desfazer.`)
  }

  const duplicate = (ref: Ref) => {
    const base = uid()
    apply((c) => {
      let n = 0
      return duplicateNode(c, tpl, ref, () => `${base}-${n++}`)
    })
    const newId = `${base}-0`
    select(ref.blockId ? { sectionId: ref.sectionId, blockId: newId } : { sectionId: newId })
  }

  const hide = (ref: Ref) => apply((c) => toggleHidden(c, tpl, ref))
  const move = (ref: Ref, dir: -1 | 1) => apply((c) => nudge(c, tpl, ref, dir))
  const change = (ref: Ref, key: string, value: Value, coalesce: boolean) =>
    apply(
      (c) => setSetting(c, tpl, ref, key, value),
      coalesce ? `${ref.sectionId}:${ref.blockId ?? ""}:${key}` : undefined
    )
  const changeTheme = (key: string, value: Value, coalesce: boolean) =>
    apply((c) => setThemeSetting(c, key, value), coalesce ? `theme:${key}` : undefined)

  const upsert = (s: ColorScheme, coalesce: boolean) =>
    apply((c) => upsertScheme(c, s), coalesce ? `scheme:${s.id}` : undefined)
  const dropScheme = (id: string) => {
    removeScheme(content, id) // lança antes de mexer em qualquer coisa, para o diálogo mostrar o motivo
    apply((c) => removeScheme(c, id))
  }

  // ---- salvar, publicar, sair ----
  const canSave = dirty && validation.ok && !saving

  const doSave = async (force = false): Promise<boolean> => {
    setSaving(true)
    const sent = h.present
    try {
      const r = await themaApi.saveContent(themeId, baseVersion, sent, force)
      dispatch({ type: "saved", content: r.content, sent })
      setBaseVersion(r.version)
      toast.success("Alterações salvas.")
      return true
    } catch (e) {
      if (e instanceof ThemaError && e.code === "thema_conflict") {
        setDialog({ t: "conflict" })
      } else {
        toast.error(errorText(e))
      }
      return false
    } finally {
      setSaving(false)
    }
  }

  const save = () => {
    if (canSave) {
      void doSave()
    }
  }

  const confirmPublish = async () => {
    setPublishing(true)
    try {
      if (dirty && !(await doSave())) {
        return
      }
      await themaApi.publishTheme(themeId)
      setRole("main")
      toast.success("Este tema agora é o tema da loja.")
    } catch (e) {
      toast.error(errorText(e))
    } finally {
      setPublishing(false)
    }
  }

  const leaveTo = (to: string) => {
    if (dirty) {
      setDialog({ t: "leave", to })
    } else {
      navigate(to)
    }
  }

  // ---- navegação pela árvore (Shift + setas) ----
  const flat = (): Selection[] => {
    const out: Selection[] = []
    for (const g of GROUPS) {
      for (const s of listOf(content, tpl, g)) {
        out.push({ sectionId: s.id })
        if (isExpanded(s, g, expanded)) {
          for (const b of s.blocks) {
            out.push({ sectionId: s.id, blockId: b.id })
          }
        }
      }
    }
    return out
  }

  const setAllExpanded = (value: boolean) => {
    const next: Record<string, boolean> = {}
    for (const g of GROUPS) {
      for (const s of listOf(content, tpl, g)) {
        next[s.id] = value
      }
    }
    setExpanded(next)
  }

  const sectionIsFixed = (s: Selection): boolean => {
    if (s.blockId) {
      return false
    }
    const sec = locate(content, tpl, s.sectionId)?.section
    return Boolean(sec && sectionDef(sec.type)?.fixed)
  }

  // ---- atalhos de teclado (na janela e dentro do quadro de pré-visualização) ----
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => undefined)
  keyRef.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null
    const typing = !!t && (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable)
    const mod = e.ctrlKey || e.metaKey
    const k = e.key.toLowerCase()
    // diálogos e menus abertos cuidam das próprias teclas
    if (dialog !== null || document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) {
      return
    }

    const stop = () => e.preventDefault()
    if (mod && k === "s") {
      stop()
      save()
      return
    }
    if (mod && !e.shiftKey && k === "z") {
      stop()
      dispatch({ type: "undo" })
      return
    }
    if (mod && (k === "y" || (e.shiftKey && k === "z"))) {
      stop()
      dispatch({ type: "redo" })
      return
    }
    if (mod && k === "/") {
      stop()
      setDialog({ t: "shortcuts" })
      return
    }
    if (mod && e.shiftKey && k === "e") {
      stop()
      setInspector((v) => !v)
      return
    }
    if (mod && e.shiftKey && k === "m") {
      stop()
      setMobile((v) => !v)
      return
    }
    if (mod && e.shiftKey && k === "o") {
      stop()
      setAllExpanded(true)
      return
    }
    if (mod && e.shiftKey && k === "p") {
      stop()
      setAllExpanded(false)
      return
    }
    if (mod && e.shiftKey && k === "h" && sel && !sectionIsFixed(sel)) {
      stop()
      hide(sel)
      return
    }
    if (typing) {
      return
    }

    if (e.shiftKey && (k === "backspace" || k === "delete") && sel && !sectionIsFixed(sel)) {
      stop()
      remove(sel)
      return
    }
    if (e.shiftKey && (k === "arrowup" || k === "arrowdown")) {
      stop()
      const list = flat()
      const i = sel ? list.findIndex((x) => x.sectionId === sel.sectionId && x.blockId === sel.blockId) : -1
      const to = k === "arrowdown" ? Math.min(list.length - 1, i + 1) : Math.max(0, i === -1 ? 0 : i - 1)
      if (list[to]) {
        select(list[to])
      }
      return
    }
    if (e.shiftKey && k === "enter" && sel) {
      stop()
      document
        .querySelector<HTMLElement>(
          'aside[aria-label="Configurações"] input, aside[aria-label="Configurações"] select, aside[aria-label="Configurações"] textarea'
        )
        ?.focus()
      return
    }
    if (e.altKey && (k === "arrowup" || k === "arrowdown") && sel && !sectionIsFixed(sel)) {
      stop()
      move(sel, k === "arrowup" ? -1 : 1)
    }
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // ---- pré-visualização ----
  const previewCtx: PreviewCtx = {
    content,
    templateKey,
    resource,
    interactive: true,
    inspector,
    selection: sel,
    onSelect: (s) => select(s),
    actions: { duplicate, toggleHidden: hide, remove },
  }

  const pageLabel = templateLabel(templateKey, resource)
  const addOptions = dialog?.t === "add-section" ? sectionsAllowedIn(dialog.group) : []
  const blockOptions = (() => {
    if (dialog?.t !== "add-block") {
      return []
    }
    const s = locate(content, tpl, dialog.sectionId)?.section
    const types = s ? (sectionDef(s.type)?.blocks?.types ?? []) : []
    return BLOCK_DEFS.filter((b) => types.includes(b.type)).map((b) => ({
      type: b.type,
      label: b.label,
      description: "",
      icon: b.icon,
    }))
  })()

  const selTitle = (() => {
    if (!sel) {
      return ""
    }
    const node = sel.blockId ? locateBlock(content, tpl, sel.blockId)?.block : locate(content, tpl, sel.sectionId)?.section
    return node ? nodeTitle(node, sel.blockId ? "block" : "section") : ""
  })()

  return (
    <div className="bg-ui-bg-subtle shadow-elevation-card-rest flex h-[calc(100vh-110px)] min-h-[600px] flex-col overflow-hidden rounded-lg">
      <h1 className="sr-only">Editor de temas: {themeName}</h1>
      <TopBar
        themeName={themeName}
        role={role}
        themeId={themeId}
        templateKey={templateKey}
        resource={resource}
        panel={panel}
        inspector={inspector}
        mobile={mobile}
        canUndo={h.past.length > 0}
        canRedo={h.future.length > 0}
        dirty={dirty}
        invalid={!validation.ok}
        saving={saving}
        publishing={publishing}
        onLeave={() => leaveTo("/thema/temas")}
        onPanel={setPanel}
        onTemplate={(key, res) => {
          setTemplateKey(key)
          setResource(res)
          setSelection(null)
        }}
        onInspector={() => setInspector((v) => !v)}
        onMobile={() => setMobile((v) => !v)}
        onUndo={() => dispatch({ type: "undo" })}
        onRedo={() => dispatch({ type: "redo" })}
        onSave={save}
        onPublish={() => setDialog({ t: "publish" })}
        onShortcuts={() => setDialog({ t: "shortcuts" })}
        onCopy={() => setDialog({ t: "copy" })}
        onOpenCode={() => leaveTo(`/thema/temas/${themeId}/codigo`)}
        onExport={(format) => {
          // Exporta o que está na tela, salvo ou não. O servidor confere tudo de novo na importação.
          if (format === "zip") {
            downloadThemeZip(themeName, null, content)
          } else {
            downloadThemeJson(themeName, null, content)
          }
          toast.success(dirty ? "Tema exportado com as alterações não salvas." : "Tema exportado.")
        }}
      />

      <div className="relative flex min-h-0 flex-1 gap-2 p-2">
        {panel ? (
          <aside
            aria-label={panel === "sections" ? "Estrutura da página" : "Configurações do tema"}
            className="bg-ui-bg-base shadow-elevation-card-rest flex w-[300px] shrink-0 flex-col overflow-hidden rounded-lg"
          >
            {panel === "sections" ? (
              <>
                <h2 className="txt-compact-small-plus border-ui-border-base border-b px-3 py-2">{pageLabel}</h2>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <SectionTree
                    content={content}
                    templateKey={tpl}
                    selection={sel}
                    expanded={expanded}
                    onSelect={select}
                    onToggleExpand={(id, next) => setExpanded((e) => ({ ...e, [id]: next }))}
                    onAddSection={(g) => setDialog({ t: "add-section", group: g })}
                    onAddBlock={requestAddBlock}
                    onToggleHidden={hide}
                    onRemove={remove}
                    onMoveSection={(id, g, i) => apply((c) => moveSection(c, tpl, id, g, i))}
                    onMoveBlock={(id, to, i) => apply((c) => moveBlock(c, tpl, id, to, i))}
                  />
                </div>
              </>
            ) : (
              <ThemeSettingsPanel content={content} onChange={changeTheme} onEditSchemes={() => setDialog({ t: "schemes" })} />
            )}
          </aside>
        ) : null}

        <main
          aria-label="Pré-visualização"
          className="bg-ui-bg-base shadow-elevation-card-rest min-w-0 flex-1 overflow-hidden rounded-lg"
        >
          {live && previewVersion > 0 ? (
            <LivePreviewFrame
              token={previewToken.current}
              templateKey={templateKey}
              mobile={mobile}
              version={previewVersion}
              inspector={inspector}
              selection={sel}
              onSelect={(s) => select(s)}
              onKeyDown={(e) => keyRef.current(e)}
              scrollToSectionId={scrollTo}
            />
          ) : live ? (
            <div role="status" aria-busy="true" className="text-ui-fg-subtle flex h-full items-center justify-center">
              <span className="txt-small">Carregando a loja…</span>
            </div>
          ) : (
            <PreviewFrame ctx={previewCtx} mobile={mobile} onKeyDown={(e) => keyRef.current(e)} scrollToSectionId={scrollTo} />
          )}
        </main>

        {sel ? (
          <aside
            aria-label="Configurações"
            className="bg-ui-bg-base shadow-elevation-flyout xl:shadow-elevation-card-rest absolute inset-x-2 bottom-2 z-30 flex max-h-[55%] flex-col overflow-hidden rounded-lg xl:static xl:inset-auto xl:z-auto xl:max-h-none xl:w-[300px] xl:shrink-0"
          >
            <SettingsPanel
              key={`${sel.sectionId}/${sel.blockId ?? ""}`}
              content={content}
              templateKey={tpl}
              selection={sel}
              onClose={() => setSelection(null)}
              onChange={change}
              onEditSchemes={() => setDialog({ t: "schemes" })}
              onDuplicate={duplicate}
              onToggleHidden={hide}
              onRemove={remove}
              onNudge={move}
            />
          </aside>
        ) : null}
      </div>

      <AddPicker
        open={dialog?.t === "add-section"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Adicionar seção"
        options={addOptions}
        onPick={(type) => dialog?.t === "add-section" && addSectionOf(dialog.group, type)}
      />
      <AddPicker
        open={dialog?.t === "add-block"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Adicionar bloco"
        options={blockOptions}
        onPick={(type) => dialog?.t === "add-block" && addBlockTo(dialog.sectionId, type)}
      />
      <SchemeDialog
        open={dialog?.t === "schemes"}
        onOpenChange={(o) => !o && setDialog(null)}
        content={content}
        onUpsert={upsert}
        onRemove={dropScheme}
        newId={uid}
      />
      <CopyDialog
        open={dialog?.t === "copy"}
        onOpenChange={(o) => !o && setDialog(null)}
        copy={content.copy}
        onChange={(key, value) => apply((c) => setCopy(c, key, value), `copy:${key}`)}
      />
      <ShortcutsDialog open={dialog?.t === "shortcuts"} onOpenChange={(o) => !o && setDialog(null)} />

      <ConfirmPrompt
        open={dialog?.t === "leave"}
        onOpenChange={(o) => !o && setDialog(null)}
        variant="danger"
        title="Sair sem salvar?"
        description="Você tem alterações que ainda não foram salvas. Se sair agora, elas serão perdidas."
        confirmLabel="Sair sem salvar"
        onConfirm={() => {
          const to = dialog?.t === "leave" ? dialog.to : "/thema/temas"
          setDialog(null)
          dispatch({ type: "saved", content }) // zera o aviso para a saída não ser bloqueada de novo
          navigate(to)
        }}
      />
      <ConfirmPrompt
        open={dialog?.t === "publish"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={`Publicar “${themeName}”?`}
        description={
          dirty
            ? "Há alterações não salvas. Vamos salvar e publicar. O tema atual vai para os rascunhos, sem perder nada."
            : "Ele passa a ser o tema da loja. O tema atual vai para os rascunhos, sem perder nada."
        }
        confirmLabel={dirty ? "Salvar e publicar" : "Publicar"}
        onConfirm={() => {
          setDialog(null)
          void confirmPublish()
        }}
      />
      <ThreeWayPrompt
        open={dialog?.t === "conflict"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Este tema foi alterado em outra janela"
        description="Alguém gravou uma versão mais nova enquanto você editava. Você pode recarregar para ver a versão gravada (suas alterações aqui serão perdidas) ou salvar mesmo assim, substituindo a outra versão."
        actions={[
          { label: "Cancelar", onClick: () => setDialog(null) },
          { label: "Recarregar", onClick: () => window.location.reload() },
          {
            label: "Salvar mesmo assim",
            variant: "danger",
            loading: saving,
            onClick: async () => {
              if (await doSave(true)) {
                setDialog(null)
              }
            },
          },
        ]}
      />
      <span className="sr-only" aria-live="polite">
        {dirty ? "Há alterações não salvas." : ""}
        {sel ? ` Selecionado: ${selTitle}.` : ""}
      </span>
    </div>
  )
}
