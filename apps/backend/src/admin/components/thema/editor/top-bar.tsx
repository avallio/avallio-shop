import {
  ArrowDownTray,
  ArrowLeft,
  ArrowUturnLeft,
  ArrowUpRightOnBox,
  BookOpen,
  CodeBranch,
  CogSixTooth,
  CursorArrowRays,
  DocumentText,
  EllipsisHorizontal,
  Keyboard,
  SidebarLeft,
  XMark,
} from "@medusajs/icons"
import { Badge, Button, DropdownMenu, IconButton, Text } from "@medusajs/ui"
import { Link } from "react-router-dom"
import { TemplatePicker } from "./template-picker"

export type LeftPanel = "sections" | "settings" | null

interface Props {
  themeName: string
  role: "main" | "unpublished"
  themeId: string
  templateKey: string
  resource?: string
  panel: LeftPanel
  inspector: boolean
  mobile: boolean
  canUndo: boolean
  canRedo: boolean
  dirty: boolean
  /** Motivos que impedem salvar (vazio = conteúdo válido). */
  errors: string[]
  showErrors: boolean
  onShowErrors: (show: boolean) => void
  saving: boolean
  publishing: boolean
  onLeave: () => void
  onPanel: (p: LeftPanel) => void
  onTemplate: (key: string, resource?: string) => void
  onInspector: () => void
  onMobile: () => void
  onUndo: () => void
  onRedo: () => void
  onSave: () => void
  onPublish: () => void
  onShortcuts: () => void
  onCopy: () => void
  onOpenCode: () => void
  onOpenMenus: () => void
  onExport: (format: "zip" | "json") => void
}

/** Botões de alternância: ligado fica em destaque, desligado fica transparente. */
const toggle = (on: boolean) => (on ? ("primary" as const) : ("transparent" as const))

export const TopBar = (p: Props) => {
  const previewTo = `/temas/${p.themeId}/visualizar?template=${encodeURIComponent(p.templateKey)}${
    p.resource ? `&resource=${encodeURIComponent(p.resource)}` : ""
  }`
  const invalid = p.errors.length > 0
  const shown = p.errors.slice(0, 5)
  return (
    <>
    <header className="bg-ui-bg-base border-ui-border-base flex shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2">
      <div className="flex items-center gap-x-1">
        <IconButton size="small" variant="transparent" aria-label="Sair do editor" onClick={p.onLeave}>
          <ArrowLeft />
        </IconButton>
        <IconButton
          size="small"
          variant={toggle(p.panel === "sections")}
          aria-label="Seções"
          aria-pressed={p.panel === "sections"}
          onClick={() => p.onPanel(p.panel === "sections" ? null : "sections")}
        >
          <SidebarLeft />
        </IconButton>
        <IconButton
          size="small"
          variant={toggle(p.panel === "settings")}
          aria-label="Configurações gerais"
          aria-pressed={p.panel === "settings"}
          onClick={() => p.onPanel(p.panel === "settings" ? null : "settings")}
        >
          <CogSixTooth />
        </IconButton>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-x-2">
        <span className="flex min-w-0 items-center gap-x-2">
          <DocumentText aria-hidden className="shrink-0" />
          <Text size="small" className="truncate" title={p.themeName}>
            {p.themeName}
          </Text>
          <Badge size="2xsmall" color={p.role === "main" ? "green" : "grey"}>
            {p.role === "main" ? "Ativo" : "Rascunho"}
          </Badge>
        </span>
        <TemplatePicker templateKey={p.templateKey} resource={p.resource} onPick={p.onTemplate} />
      </div>

      <div className="flex items-center gap-x-1">
        <IconButton
          size="small"
          variant={toggle(p.inspector)}
          aria-label="Inspetor de pré-visualização"
          aria-pressed={p.inspector}
          onClick={p.onInspector}
        >
          <CursorArrowRays />
        </IconButton>
        <Button
          size="small"
          variant={p.mobile ? "primary" : "transparent"}
          aria-label="Pré-visualizar no celular"
          aria-pressed={p.mobile}
          onClick={p.onMobile}
        >
          Celular
        </Button>
        <IconButton size="small" variant="transparent" aria-label="Desfazer" disabled={!p.canUndo} onClick={p.onUndo}>
          <ArrowUturnLeft />
        </IconButton>
        <IconButton size="small" variant="transparent" aria-label="Refazer" disabled={!p.canRedo} onClick={p.onRedo}>
          <ArrowUturnLeft className="-scale-x-100" />
        </IconButton>

        <DropdownMenu>
          <DropdownMenu.Trigger asChild>
            <IconButton size="small" variant="transparent" aria-label="Mais ações do editor">
              <EllipsisHorizontal />
            </IconButton>
          </DropdownMenu.Trigger>
          <DropdownMenu.Content align="end" className="min-w-[260px]">
            <DropdownMenu.Item className="gap-x-2" onClick={p.onOpenCode}>
              <CodeBranch />
              Editar código
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" onClick={p.onOpenMenus}>
              Gerenciar menus
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" onClick={p.onCopy}>
              <DocumentText />
              Editar conteúdo padrão do tema
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item className="gap-x-2" onClick={() => p.onExport("zip")}>
              <ArrowDownTray />
              Exportar tema (zip)
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" onClick={() => p.onExport("json")}>
              <ArrowDownTray />
              Exportar theme.json
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item className="gap-x-2" asChild>
              <Link to={previewTo} target="_blank" rel="noopener noreferrer">
                <ArrowUpRightOnBox />
                Ver
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" asChild>
              <Link to="/temas/ajuda" target="_blank" rel="noopener noreferrer">
                <BookOpen />
                Ver documentação
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Item className="gap-x-2" onClick={p.onShortcuts}>
              <Keyboard />
              Atalhos do teclado
            </DropdownMenu.Item>
            <DropdownMenu.Separator />
          </DropdownMenu.Content>
        </DropdownMenu>

        {p.role === "unpublished" ? (
          <Button size="small" variant="secondary" isLoading={p.publishing} onClick={p.onPublish}>
            Publicar
          </Button>
        ) : null}
        <Button
          size="small"
          isLoading={p.saving}
          disabled={!p.dirty && !invalid}
          aria-describedby={invalid ? "save-errors" : undefined}
          onClick={() => (invalid ? p.onShowErrors(!p.showErrors) : p.onSave())}
        >
          Salvar
        </Button>
      </div>
    </header>
    {invalid && p.showErrors ? (
      <div id="save-errors" role="alert" className="bg-ui-bg-base border-ui-border-base flex flex-col gap-y-1 border-b px-3 py-2">
        <div className="flex items-center justify-between gap-x-2">
          <Text size="small" weight="plus" className="text-ui-fg-error">
            Não dá para salvar: {p.errors.length} {p.errors.length === 1 ? "problema" : "problemas"}. Corrija e tente de novo.
          </Text>
          <IconButton size="small" variant="transparent" aria-label="Fechar lista de problemas" onClick={() => p.onShowErrors(false)}>
            <XMark />
          </IconButton>
        </div>
        <ul className="m-0 list-disc pl-5">
          {shown.map((e) => (
            <li key={e}>
              <Text size="xsmall" className="text-ui-fg-subtle">
                {e}
              </Text>
            </li>
          ))}
        </ul>
        {p.errors.length > shown.length ? (
          <Text size="xsmall" className="text-ui-fg-subtle">
            E mais {p.errors.length - shown.length}.
          </Text>
        ) : null}
      </div>
    ) : null}
    </>
  )
}
