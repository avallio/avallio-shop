import { Button, Container, Text } from "@medusajs/ui"
import { useEffect, useRef, useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { LivePreviewFrame } from "../../../../../components/thema/editor/preview/live-preview-frame"
import { PreviewFrame } from "../../../../../components/thema/editor/preview/preview-frame"
import { ThemeLoader } from "../../../../../components/thema/editor/theme-loader"
import { isResource, isTemplateKey, templateLabel } from "../../../../../../lib/thema/templates"
import type { ThemeContent } from "../../../../../../lib/thema/types"
import { STOREFRONT_URL, newPreviewToken, themaApi } from "../../../../../lib/thema/api"

/** Página inicial: a loja de verdade desenhando o tema salvo. Outras páginas: a prévia desenhada pelo painel. */
const SavedPreview = ({ content, template, resource }: { content: ThemeContent; template: string; resource?: string }) => {
  const token = useRef(newPreviewToken())
  const [state, setState] = useState<"loading" | "live" | "fallback">(STOREFRONT_URL && template === "index" ? "loading" : "fallback")

  useEffect(() => {
    if (state !== "loading") {
      return
    }
    themaApi
      .savePreview(token.current, content)
      .then(() => setState("live"))
      .catch(() => setState("fallback"))
  }, [state, content])

  if (state === "live") {
    return <LivePreviewFrame token={token.current} templateKey={template} mobile={false} version={1} inspector={false} selection={null} />
  }
  if (state === "loading") {
    return (
      <div role="status" aria-busy="true" className="text-ui-fg-subtle flex h-full items-center justify-center">
        <span className="txt-small">Carregando a loja…</span>
      </div>
    )
  }
  return (
    <PreviewFrame
      mobile={false}
      ctx={{ content, templateKey: template, resource, interactive: false, inspector: false, selection: null }}
    />
  )
}

/** O tema salvo em tela cheia, sem realces do editor. Os links da vitrine de teste não levam a lugar nenhum. */
const PreviewPage = () => {
  const { id = "" } = useParams()
  const [searchParams] = useSearchParams()
  const t = searchParams.get("template")
  const template = t && isTemplateKey(t) ? t : "index"
  const r = searchParams.get("resource")
  const resource = r && isResource(template, r) ? r : undefined

  return (
    <ThemeLoader themeId={id} key={id}>
      {({ theme, content }) => (
        <div className="flex h-[calc(100vh-110px)] min-h-[560px] flex-col gap-y-3">
          <Container className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <Text size="small" className="mr-auto">
              Visualização do tema salvo: <strong>{theme.name}</strong> · {templateLabel(template, resource)}
            </Text>
            {STOREFRONT_URL && theme.role === "main" ? (
              <Button size="small" variant="secondary" asChild>
                <a href={STOREFRONT_URL} target="_blank" rel="noopener noreferrer">
                  Abrir loja em nova aba
                </a>
              </Button>
            ) : null}
            <Button size="small" variant="secondary" asChild>
              <Link to={`/thema/temas/${theme.id}/editor`}>Editar tema</Link>
            </Button>
            <Button size="small" variant="secondary" asChild>
              <Link to="/thema/temas">Voltar aos temas</Link>
            </Button>
          </Container>
          <Container className="min-h-0 flex-1 overflow-hidden p-0">
            <SavedPreview content={content} template={template} resource={resource} />
          </Container>
        </div>
      )}
    </ThemeLoader>
  )
}

export const handle = {
  breadcrumb: () => "Visualizar",
}

export default PreviewPage
