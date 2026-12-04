import { Plus, Trash } from "@medusajs/icons"
import { Badge, Button, Container, IconButton, Input, Prompt, Skeleton, Text, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { errorText, themaApi, type ThemaPage } from "../../lib/thema/api"
import { formatWhen } from "../../lib/thema/format"

/** Fuso da loja, o mesmo usado pelo módulo thema. */
const TIME_ZONE = "America/Sao_Paulo"

const COLUMNS = "grid grid-cols-[2fr_1fr_2fr_1fr_40px] items-center gap-x-4 px-6"

/** Página visível com data no futuro ainda não aparece: vira "Agendada". */
const isScheduled = (page: ThemaPage) =>
  page.visibility === "visible" && page.publish_at !== null && new Date(page.publish_at).getTime() > Date.now()

const badgeText = (page: ThemaPage) => {
  if (isScheduled(page)) {
    return "Agendada"
  }
  return page.visibility === "visible" ? "Visível" : "Oculta"
}

const badgeColor = (page: ThemaPage) => {
  if (isScheduled(page)) {
    return "orange"
  }
  return page.visibility === "visible" ? "green" : "grey"
}

/** Lista de páginas com busca, adicionar e excluir. */
export const PagesView = () => {
  const navigate = useNavigate()
  const [pages, setPages] = useState<ThemaPage[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [deleting, setDeleting] = useState<ThemaPage | null>(null)

  const reload = async () => {
    try {
      setPages((await themaApi.listPages()).pages)
      setLoadError(null)
    } catch (e) {
      setLoadError(errorText(e))
    }
  }

  useEffect(() => {
    void reload()
  }, [])

  const remove = async (page: ThemaPage) => {
    try {
      await themaApi.deletePage(page.id)
      toast.success("Página excluída.")
      await reload()
    } catch (e) {
      toast.error(errorText(e))
    }
  }

  const term = query.trim().toLowerCase()
  const shown = (pages ?? []).filter((page) => page.title.toLowerCase().includes(term))

  return (
    <>
      <Container className="p-0">
        <div className="flex items-center justify-between gap-x-3 px-6 py-4">
          <Input
            size="small"
            placeholder="Pesquisar páginas"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="max-w-[320px]"
          />
          <Button size="small" onClick={() => navigate("/paginas/nova")}>
            <Plus />
            Adicionar página
          </Button>
        </div>

        <div className={`${COLUMNS} border-y bg-ui-bg-subtle py-2`}>
          <Text size="small" weight="plus">Título</Text>
          <Text size="small" weight="plus">Visibilidade</Text>
          <Text size="small" weight="plus">Conteúdo</Text>
          <Text size="small" weight="plus">Atualizada</Text>
          <span />
        </div>

        {pages === null && loadError === null && (
          <div role="status" aria-busy="true" aria-label="Carregando páginas" className="p-6">
            <Skeleton className="h-[160px] w-full" />
          </div>
        )}

        {pages === null && loadError !== null && (
          <div className="flex flex-col items-start gap-y-3 p-6">
            <Text size="small" className="text-ui-fg-subtle">
              Não foi possível carregar as páginas. {loadError}
            </Text>
            <Button size="small" variant="secondary" onClick={reload}>
              Tentar de novo
            </Button>
          </div>
        )}

        {pages !== null && shown.length === 0 && (
          <Text size="small" className="text-ui-fg-subtle px-6 py-6">
            {pages.length === 0 ? "Nenhuma página ainda. Clique em Adicionar página." : "Nenhuma página com esse nome."}
          </Text>
        )}

        {shown.map((page) => (
          <div key={page.id} className={`${COLUMNS} border-b py-3 last:border-b-0`}>
            <Text size="small" weight="plus" className="truncate">{page.title}</Text>
            <div>
              <Badge size="2xsmall" color={badgeColor(page)}>
                {badgeText(page)}
              </Badge>
            </div>
            <Text size="small" className="text-ui-fg-subtle truncate">{page.content || "—"}</Text>
            <Text size="small" className="text-ui-fg-subtle">{formatWhen(page.updated_at, TIME_ZONE)}</Text>
            <IconButton
              size="small"
              variant="transparent"
              aria-label={`Excluir ${page.title}`}
              onClick={() => setDeleting(page)}
            >
              <Trash />
            </IconButton>
          </div>
        ))}
      </Container>

      <Prompt open={deleting !== null} variant="danger" onOpenChange={(o) => !o && setDeleting(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Excluir “{deleting?.title}”?</Prompt.Title>
            <Prompt.Description>Esta página sai da lista e da vitrine.</Prompt.Description>
          </Prompt.Header>
          <Prompt.Footer>
            <Prompt.Cancel>Cancelar</Prompt.Cancel>
            <Prompt.Action
              onClick={() => {
                const page = deleting
                setDeleting(null)
                if (page) {
                  void remove(page)
                }
              }}
            >
              Excluir página
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>
    </>
  )
}
