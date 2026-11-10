import { Button, Container, Heading, Skeleton, Text } from "@medusajs/ui"
import { useCallback, useEffect, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import type { ThemeContent } from "../../../../lib/thema/types"
import { ThemaError, errorText, themaApi, type ThemeMeta } from "../../../lib/thema/api"
import { StoreCollectionsContext } from "./store-collections"

/** Carrega o tema e o conteúdo e entrega a quem desenha a tela. Cuida de carregando, erro e tema que não existe. */
export const ThemeLoader = ({
  themeId,
  children,
}: {
  themeId: string
  children: (data: { theme: ThemeMeta; content: ThemeContent }) => ReactNode
}) => {
  const [data, setData] = useState<{ theme: ThemeMeta; content: ThemeContent; collections: { handle: string; title: string }[] } | null>(null)
  const [error, setError] = useState<{ text: string; notFound: boolean } | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      setData(await themaApi.getContent(themeId))
    } catch (e) {
      setError({ text: errorText(e), notFound: e instanceof ThemaError && e.code === "thema_not_found" })
    }
  }, [themeId])

  useEffect(() => {
    void load()
  }, [load])

  if (error) {
    return (
      <Container className="flex flex-col items-start gap-y-3 p-6">
        <Heading level="h2">{error.notFound ? "Tema não encontrado" : "Não foi possível abrir o tema"}</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          {error.notFound ? "Este tema não existe mais. Ele pode ter sido excluído." : error.text}
        </Text>
        <div className="flex gap-x-2">
          {error.notFound ? null : (
            <Button size="small" onClick={load}>
              Tentar de novo
            </Button>
          )}
          <Button size="small" variant="secondary" asChild>
            <Link to="/thema/temas">Voltar para os temas</Link>
          </Button>
        </div>
      </Container>
    )
  }

  if (!data) {
    return (
      <div role="status" aria-busy="true" aria-label="Carregando o tema" className="flex flex-col gap-y-3">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[480px] w-full" />
      </div>
    )
  }

  return <StoreCollectionsContext.Provider value={data.collections}>{children(data)}</StoreCollectionsContext.Provider>
}
