import { useParams } from "react-router-dom"
import { MenusEditor } from "../../../../components/thema/editor/menus-editor"
import { ThemeLoader } from "../../../../components/thema/editor/theme-loader"

const MenusPage = () => {
  const { id = "" } = useParams()
  return (
    <ThemeLoader themeId={id} key={id}>
      {({ theme, content }) => <MenusEditor themeId={theme.id} themeName={theme.name} initialContent={content} />}
    </ThemeLoader>
  )
}

export const handle = {
  breadcrumb: () => "Menus",
}

export default MenusPage
