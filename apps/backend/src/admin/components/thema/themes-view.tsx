import {
  ArrowDownTray,
  ArrowUpRightOnBox,
  ArrowUpTray,
  EllipsisHorizontal,
  Eye,
  Pencil,
  Photo,
  Plus,
  SquaresPlus,
  Trash,
} from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  DropdownMenu,
  Heading,
  IconButton,
  Input,
  Label,
  Prompt,
  Skeleton,
  Text,
  toast,
} from "@medusajs/ui"
import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  errorText,
  STOREFRONT_URL,
  themaApi,
  ThemaError,
  type CatalogItem,
  type Overview,
  type ThemeMeta,
} from "../../lib/thema/api"
import { formatWhen } from "../../lib/thema/format"
import { downloadThemeZip, readThemeZip } from "../../lib/thema/zip"
import { AccessMenu } from "./access-menu"
import { ThemeThumbnail } from "./theme-thumbnail"

function useOverview() {
  const [data, setData] = useState<Overview | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setData(await themaApi.overview())
      setError(null)
    } catch (e) {
      setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return { data, error, reload: load }
}

/** Menu "…" de um tema: Ver prévia, Renomear, Duplicar, Baixar zip e, nos rascunhos, Excluir. */
const ThemeMenu = ({
  theme,
  atLimit,
  busy,
  onDark,
  onRename,
  onDuplicate,
  onDownload,
  onDelete,
}: {
  theme: ThemeMeta
  atLimit: boolean
  busy: boolean
  /** Sobre o cartão escuro do tema publicado: o ícone precisa de cor clara. */
  onDark?: boolean
  onRename: () => void
  onDuplicate: () => void
  onDownload: () => void
  onDelete?: () => void
}) => (
  <DropdownMenu>
    <DropdownMenu.Trigger asChild>
      <IconButton
        size="small"
        variant="transparent"
        isLoading={busy}
        className={onDark ? "text-ui-contrast-fg-secondary hover:text-ui-contrast-fg-primary" : undefined}
        aria-label={`Mais ações do tema ${theme.name}`}
      >
        <EllipsisHorizontal />
      </IconButton>
    </DropdownMenu.Trigger>
    <DropdownMenu.Content align="end">
      <DropdownMenu.Item className="gap-x-2" asChild>
        <Link to={`/temas/${theme.id}/visualizar`}>
          <Eye className="text-ui-fg-subtle" />
          Ver prévia
        </Link>
      </DropdownMenu.Item>
      <DropdownMenu.Item className="gap-x-2" onClick={onRename}>
        <Pencil className="text-ui-fg-subtle" />
        Renomear
      </DropdownMenu.Item>
      <DropdownMenu.Item
        className="gap-x-2"
        disabled={atLimit}
        onClick={onDuplicate}
      >
        <SquaresPlus className="text-ui-fg-subtle" />
        {atLimit ? "Duplicar (limite de temas atingido)" : "Duplicar"}
      </DropdownMenu.Item>
      <DropdownMenu.Item className="gap-x-2" onClick={onDownload}>
        <ArrowDownTray className="text-ui-fg-subtle" />
        Baixar zip
      </DropdownMenu.Item>
      {onDelete && (
        <>
          <DropdownMenu.Separator />
          <DropdownMenu.Item className="text-ui-fg-error gap-x-2" onClick={onDelete}>
            <Trash />
            Excluir
          </DropdownMenu.Item>
        </>
      )}
    </DropdownMenu.Content>
  </DropdownMenu>
)

const EditLink = ({ theme }: { theme: ThemeMeta }) => (
  <Button size="small" variant="secondary" asChild>
    <Link to={`/temas/${theme.id}/editor`} aria-label={`Editar tema ${theme.name}`}>
      Editar tema
    </Link>
  </Button>
)

const Thumb = ({ name }: { name: string }) => (
  <div
    role="img"
    aria-label={`Pré-visualização do tema ${name} ainda não disponível`}
    className="bg-ui-bg-component text-ui-fg-muted flex h-[84px] w-[126px] shrink-0 items-center justify-center rounded-lg"
  >
    <Photo />
  </div>
)

export const ThemesView = () => {
  const { data, error, reload } = useOverview()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [publishing, setPublishing] = useState<ThemeMeta | null>(null)
  const [deleting, setDeleting] = useState<ThemeMeta | null>(null)
  const [renaming, setRenaming] = useState<{ theme: ThemeMeta; name: string } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  if (error && !data) {
    return (
      <Container className="flex flex-col items-start gap-y-3 p-6">
        <Heading level="h2">Não foi possível carregar os temas</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Sua loja não foi alterada. {error}
        </Text>
        <Button size="small" onClick={reload}>
          Tentar de novo
        </Button>
      </Container>
    )
  }

  if (!data) {
    return (
      <div role="status" aria-busy="true" aria-label="Carregando temas" className="flex flex-col gap-y-3">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-[220px] w-full" />
        <Skeleton className="h-[100px] w-full" />
      </div>
    )
  }

  const { store, main, drafts, catalog, themeCount } = data
  const atLimit = themeCount >= store.themeLimit

  const run = async (id: string, work: () => Promise<string>) => {
    setBusyId(id)
    try {
      toast.success(await work())
      await reload()
    } catch (e) {
      toast.error(errorText(e, store.themeLimit))
      await reload()
    } finally {
      setBusyId(null)
    }
  }

  const duplicate = (t: ThemeMeta) =>
    run(t.id, async () => {
      const { theme } = await themaApi.createTheme({ duplicateFrom: t.id })
      return `Criamos “${theme.name}” nos rascunhos.`
    })

  const addFromCatalog = (item: CatalogItem) =>
    run(item.id, async () => {
      const { theme } = await themaApi.createTheme({ catalogId: item.id })
      return `“${theme.name}” foi adicionado aos rascunhos.`
    })

  const importZip = (file: File) =>
    run("import", async () => {
      const pkg = (await readThemeZip(file).catch((e: Error) => {
        throw new ThemaError("unknown", e.message)
      })) as Record<string, unknown>
      const { theme } = await themaApi.createTheme({ import: pkg })
      return `“${theme.name}” foi importado para os rascunhos.`
    })

  const download = (t: ThemeMeta) =>
    run(`zip-${t.id}`, async () => {
      const { content } = await themaApi.getContent(t.id)
      downloadThemeZip(t.name, t.versionLabel, content)
      return `Baixamos “${t.name}” em zip.`
    })

  const publish = (t: ThemeMeta) =>
    run(t.id, async () => {
      const { theme } = await themaApi.publishTheme(t.id)
      return `“${theme.name}” agora é o tema da loja.`
    })

  const rename = (t: ThemeMeta, name: string) =>
    run(t.id, async () => {
      const { theme } = await themaApi.renameTheme(t.id, name)
      return `Renomeamos para “${theme.name}”.`
    })

  const remove = (t: ThemeMeta) =>
    run(t.id, async () => {
      await themaApi.deleteTheme(t.id)
      return `“${t.name}” foi excluído.`
    })

  return (
    <div className="flex flex-col gap-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {/* Prévia do tema publicado: a loja de verdade dentro do painel. "Abrir loja" vai para a vitrine em outra aba. */}
        {main ? (
          <Button size="small" asChild>
            <Link to={`/temas/${main.id}/visualizar`} aria-label={`Ver prévia do tema ${main.name}`}>
              <Eye />
              Ver prévia
            </Link>
          </Button>
        ) : null}
        {STOREFRONT_URL ? (
          <Button size="small" variant="secondary" asChild>
            <a href={STOREFRONT_URL} target="_blank" rel="noopener noreferrer">
              <ArrowUpRightOnBox />
              Abrir loja
            </a>
          </Button>
        ) : null}
        <span className="bg-ui-border-base mx-1 hidden h-5 w-px sm:block" aria-hidden />
        <input
          ref={fileInput}
          type="file"
          accept=".zip,application/zip"
          className="hidden"
          aria-label="Arquivo zip do tema"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            if (file) {
              void importZip(file)
            }
          }}
        />
        <Button
          size="small"
          variant="secondary"
          disabled={atLimit}
          isLoading={busyId === "import"}
          onClick={() => fileInput.current?.click()}
        >
          <ArrowUpTray />
          {atLimit ? "Importar (limite de temas atingido)" : "Importar tema"}
        </Button>
        <AccessMenu store={store} onChanged={reload} />
      </div>

      {main ? (
        <Container
          role="region"
          aria-label="Tema publicado"
          className="bg-ui-contrast-bg-base text-ui-contrast-fg-primary flex flex-col gap-y-4 p-6"
        >
          <ThemeThumbnail key={main.id} themeId={main.id} name={main.name} />
          <div className="flex flex-wrap items-end gap-3">
            <div className="mr-auto min-w-0">
              <Heading level="h2" className="truncate text-ui-contrast-fg-primary" title={main.name}>
                {main.name}
              </Heading>
              <Text size="small" className="text-ui-contrast-fg-secondary">
                {main.versionLabel ? `${main.versionLabel} · ` : ""}Salvo{" "}
                {formatWhen(main.lastSavedAt, store.timeZone)}
              </Text>
            </div>
            <EditLink theme={main} />
            <ThemeMenu
              theme={main}
              atLimit={atLimit}
              busy={busyId === main.id || busyId === `zip-${main.id}`}
              onDark
              onRename={() => setRenaming({ theme: main, name: main.name })}
              onDuplicate={() => duplicate(main)}
              onDownload={() => download(main)}
            />
          </div>
        </Container>
      ) : (
        <Container className="flex flex-col gap-y-1 p-6">
          <Heading level="h2">Nenhum tema publicado</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Publique um rascunho para a loja voltar a ter uma vitrine.
          </Text>
        </Container>
      )}

      <section aria-labelledby="thema-drafts" className="flex flex-col gap-y-3">
        <Heading level="h2" id="thema-drafts">
          Rascunhos
        </Heading>
        {drafts.length === 0 ? (
          <Container className="flex flex-col items-start gap-y-3 p-6">
            <Heading level="h3">Nenhum rascunho ainda</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Duplique o tema atual para testar mudanças sem risco para a loja.
            </Text>
            {main && (
              <Button
                size="small"
                variant="secondary"
                disabled={atLimit}
                isLoading={busyId === main.id}
                onClick={() => duplicate(main)}
              >
                <SquaresPlus />
                Duplicar tema atual
              </Button>
            )}
          </Container>
        ) : (
          <ul className="flex flex-col gap-y-3">
            {drafts.map((t) => (
              <li key={t.id}>
                <Container className="flex flex-wrap items-center gap-4 p-3">
                  <Thumb name={t.name} />
                  <div className="mr-auto min-w-0 flex-1">
                    <Text size="small" weight="plus" className="truncate" title={t.name}>
                      {t.name}
                    </Text>
                    <div className="flex flex-wrap items-center gap-2">
                      <Text size="small" className="text-ui-fg-subtle">
                        Criado {formatWhen(t.createdAt, store.timeZone)}
                      </Text>
                      {main && t.createdAt < main.lastSavedAt && (
                        <Badge size="2xsmall" color="grey">
                          Anterior ao tema publicado
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="small"
                      variant="secondary"
                      isLoading={busyId === t.id}
                      aria-label={`Publicar ${t.name}`}
                      onClick={() => setPublishing(t)}
                    >
                      Publicar
                    </Button>
                    <EditLink theme={t} />
                    <ThemeMenu
                      theme={t}
                      atLimit={atLimit}
                      busy={busyId === t.id || busyId === `zip-${t.id}`}
                      onRename={() => setRenaming({ theme: t, name: t.name })}
                      onDuplicate={() => duplicate(t)}
                      onDownload={() => download(t)}
                      onDelete={() => setDeleting(t)}
                    />
                  </div>
                </Container>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="thema-catalog" className="flex flex-col gap-y-3">
        <div>
          <Heading level="h2" id="thema-catalog">
            Catálogo de temas
          </Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Escolha um tema para testar sem mexer na loja.
          </Text>
        </div>
        {catalog.length === 0 ? (
          <Text size="small" className="text-ui-fg-subtle">
            O catálogo está vazio por enquanto.
          </Text>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
            {catalog.map((c) => (
              <li key={c.id}>
                <Container className="flex flex-col gap-y-2 p-3">
                  <div
                    role="img"
                    aria-label={`Pré-visualização do tema ${c.name} ainda não disponível`}
                    className="bg-ui-bg-component text-ui-fg-muted flex h-[130px] items-center justify-center rounded-lg"
                  >
                    <Photo />
                  </div>
                  <Text size="small" weight="plus">
                    {c.name}
                  </Text>
                  <Text size="small" className="text-ui-fg-subtle">
                    por {c.author}
                  </Text>
                  <div>
                    <Button
                      size="small"
                      variant="secondary"
                      disabled={atLimit}
                      isLoading={busyId === c.id}
                      aria-label={`Adicionar ${c.name}`}
                      onClick={() => addFromCatalog(c)}
                    >
                      <Plus />
                      Adicionar
                    </Button>
                  </div>
                </Container>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Prompt open={publishing !== null} onOpenChange={(o) => !o && setPublishing(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Publicar “{publishing?.name}”?</Prompt.Title>
            <Prompt.Description>
              Ele passa a ser o tema da loja. O tema atual vai para os rascunhos, sem perder nada.
            </Prompt.Description>
          </Prompt.Header>
          <Prompt.Footer>
            <Prompt.Cancel>Cancelar</Prompt.Cancel>
            <Prompt.Action
              onClick={() => {
                const t = publishing
                setPublishing(null)
                if (t) {
                  void publish(t)
                }
              }}
            >
              Publicar
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>

      <Prompt open={renaming !== null} onOpenChange={(o) => !o && setRenaming(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Renomear tema</Prompt.Title>
            <Prompt.Description>Escolha o nome que vai aparecer na lista de temas.</Prompt.Description>
          </Prompt.Header>
          <div className="flex flex-col gap-y-2 px-6 pb-2">
            <Label htmlFor="thema-rename" size="small" weight="plus">
              Nome do tema
            </Label>
            <Input
              id="thema-rename"
              autoFocus
              maxLength={60}
              value={renaming?.name ?? ""}
              onChange={(e) => setRenaming((r) => (r ? { ...r, name: e.target.value } : r))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && renaming && renaming.name.trim()) {
                  e.preventDefault()
                  const { theme, name } = renaming
                  setRenaming(null)
                  void rename(theme, name.trim())
                }
              }}
            />
          </div>
          <Prompt.Footer>
            <Prompt.Cancel>Cancelar</Prompt.Cancel>
            <Prompt.Action
              disabled={!renaming || !renaming.name.trim() || renaming.name.trim() === renaming.theme.name}
              onClick={() => {
                const r = renaming
                setRenaming(null)
                if (r) {
                  void rename(r.theme, r.name.trim())
                }
              }}
            >
              Salvar
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>

      <Prompt open={deleting !== null} variant="danger" onOpenChange={(o) => !o && setDeleting(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Excluir “{deleting?.name}”?</Prompt.Title>
            <Prompt.Description>Esta ação é permanente e não dá para desfazer.</Prompt.Description>
          </Prompt.Header>
          <Prompt.Footer>
            <Prompt.Cancel>Cancelar</Prompt.Cancel>
            <Prompt.Action
              onClick={() => {
                const t = deleting
                setDeleting(null)
                if (t) {
                  void remove(t)
                }
              }}
            >
              Excluir tema
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>
    </div>
  )
}
