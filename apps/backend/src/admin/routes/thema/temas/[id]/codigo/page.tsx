import { useParams } from "react-router-dom"
import { CodeEditor } from "../../../../../components/thema/editor/code-editor"
import { ThemeLoader } from "../../../../../components/thema/editor/theme-loader"

const CodePage = () => {
  const { id = "" } = useParams()
  return (
    <ThemeLoader themeId={id} key={id}>
      {({ theme, content }) => <CodeEditor themeId={theme.id} themeName={theme.name} initialContent={content} />}
    </ThemeLoader>
  )
}

export const handle = {
  breadcrumb: () => "Código",
}

export default CodePage
