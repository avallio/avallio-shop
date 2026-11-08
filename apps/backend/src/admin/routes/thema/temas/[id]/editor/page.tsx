import { useParams, useSearchParams } from "react-router-dom"
import { EditorShell } from "../../../../../components/thema/editor/editor-shell"
import { ThemeLoader } from "../../../../../components/thema/editor/theme-loader"
import { isResource, isTemplateKey } from "../../../../../../lib/thema/templates"

const EditorPage = () => {
  const { id = "" } = useParams()
  const [searchParams] = useSearchParams()

  // O endereço guarda o ponto em que o editor estava. Valores que não existem são ignorados.
  const read = () => {
    const t = searchParams.get("template")
    const template = t && isTemplateKey(t) ? t : "index"
    const r = searchParams.get("resource")
    return {
      template,
      resource: r && isResource(template, r) ? r : undefined,
      sectionId: searchParams.get("section") ?? undefined,
      blockId: searchParams.get("block") ?? undefined,
      panel: searchParams.get("panel") === "settings" ? ("settings" as const) : ("sections" as const),
    }
  }

  return (
    <ThemeLoader themeId={id} key={id}>
      {({ theme, content }) => (
        <EditorShell
          themeId={theme.id}
          themeName={theme.name}
          initialRole={theme.role}
          initialContent={content}
          initial={read()}
        />
      )}
    </ThemeLoader>
  )
}

export const handle = {
  breadcrumb: () => "Editor",
}

export default EditorPage
