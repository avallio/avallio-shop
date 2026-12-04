/**
 * Cria os menus Institucional, Políticas e Categorias no tema "Testes" e coloca um bloco de menu para cada um
 * no rodapé, na ordem da imagem. Os blocos de link antigos do rodapé são substituídos.
 *
 *   npx medusa exec ./src/scripts/testes-menus-rodape.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { Menu, ThemeContent } from "../lib/thema/types"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

const THEME_NAME = "Testes"

const menus: Menu[] = [
  {
    id: "menu-institucional",
    name: "Institucional",
    items: [
      { id: "mi-1", label: "Quem Somos", link: "/about" },
      { id: "mi-2", label: "Como Comprar", link: "/faq" },
      { id: "mi-3", label: "Compra Segura", link: "/privacy" },
      { id: "mi-4", label: "Atendimento", link: "/contact" },
      { id: "mi-5", label: "Site Confiável", link: "/about" },
    ],
  },
  {
    id: "menu-politicas",
    name: "Políticas",
    items: [
      { id: "mp-1", label: "Política de Entrega", link: "/shipping" },
      { id: "mp-2", label: "Política de Privacidade", link: "/privacy" },
      { id: "mp-3", label: "Política de Devolução", link: "/returns" },
      { id: "mp-4", label: "Política de Cookies", link: "/privacy" },
      { id: "mp-5", label: "Termos de Uso", link: "/terms" },
    ],
  },
  {
    id: "menu-categorias",
    name: "Categorias",
    items: [
      { id: "mc-1", label: "Mais vendidos", link: "/store" },
      { id: "mc-2", label: "Papelaria e Escritório", link: "/categories/papelaria-e-escritorio" },
      { id: "mc-3", label: "Lavanderia e Limpeza", link: "/categories/lavanderia-e-limpeza" },
      { id: "mc-4", label: "Utilidades Domésticas", link: "/categories/utilidades-domesticas" },
      { id: "mc-5", label: "Higiene Pessoal", link: "/categories/higiene-pessoal" },
    ],
  },
]

export default async function testesMenusRodape({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  const theme = [overview.main, ...overview.drafts].find((t) => t && t.name === THEME_NAME) ?? null
  if (!theme) {
    throw new Error(`Tema "${THEME_NAME}" não encontrado.`)
  }

  const { content } = await service.getThemeContent(theme.id)
  const next = JSON.parse(JSON.stringify(content)) as ThemeContent
  next.menus = menus

  const footer = next.footer.find((s) => s.type === "footer")
  if (!footer) {
    throw new Error("O tema não tem seção de rodapé.")
  }
  footer.blocks = menus.map((m, i) => ({
    id: `rodape-menu-${i + 1}`,
    type: "footer-menu",
    hidden: false,
    settings: { menu: m.id },
  }))

  const saved = await service.saveContent({
    id: theme.id,
    baseVersion: content.version,
    content: next,
    force: false,
  })
  logger.info(`Tema "${THEME_NAME}": menus criados e colocados no rodapé (versão ${saved.version}).`)
}
