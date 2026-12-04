// Formato do tema publicado, como a API /store/thema entrega. Espelha src/lib/thema/types.ts do backend.
export type ThemaValue = string | number | boolean
export type ThemaValues = Record<string, ThemaValue>

export type ThemaBlock = {
  id: string
  type: string
  hidden: boolean
  settings: ThemaValues
}

export type ThemaSection = {
  id: string
  type: string
  hidden: boolean
  settings: ThemaValues
  blocks: ThemaBlock[]
}

export type ThemaColorScheme = {
  id: string
  name: string
  bg: string
  text: string
  accent: string
  buttonBg: string
  buttonText: string
}

export type ThemaMenuItem = { id: string; label: string; link: string }
export type ThemaMenu = { id: string; name: string; items: ThemaMenuItem[] }

export type ThemaContent = {
  version: number
  /** Menus do tema, escolhidos pelos rodapés. Temas antigos podem não ter. */
  menus?: ThemaMenu[]
  header: ThemaSection[]
  footer: ThemaSection[]
  templates: Record<string, ThemaSection[]>
  settings: ThemaValues
  colorSchemes: ThemaColorScheme[]
  copy: Record<string, string>
}

export type ThemaPublished = {
  theme: { id: string; name: string; role: string }
  content: ThemaContent
  /** Liga o tema na página inicial, nas preferências do painel. */
  homeFromTheme: boolean
}