import { Button, Container, Text } from "@medusajs/ui"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { PreviewFrame } from "../../../../../components/thema/editor/preview/preview-frame"
import { ThemeLoader } from "../../../../../components/thema/editor/theme-loader"
import { isResource, isTemplateKey, templateLabel } from "../../../../../../lib/thema/templates"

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
            <Button size="small" variant="secondary" asChild>
              <Link to={`/thema/temas/${theme.id}/editor`}>Voltar ao editor</Link>
            </Button>
          </Container>
          <Container className="min-h-0 flex-1 overflow-hidden p-0">
            <PreviewFrame
              mobile={false}
              ctx={{ content, templateKey: template, resource, interactive: false, inspector: false, selection: null }}
            />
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
