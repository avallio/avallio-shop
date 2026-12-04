/**
 * Coloca os módulos "Faixa de benefícios" e "Categorias em círculos" na página inicial do tema "Testes",
 * no lugar das seções de benefícios e de categorias que estavam ali. Só troca essas duas seções.
 *
 *   npx medusa exec ./src/scripts/testes-modulos-home.ts
 */
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { ThemeContent } from "../lib/thema/types"
import { THEMA_MODULE } from "../modules/thema"
import ThemaModuleService from "../modules/thema/service"

const THEME_NAME = "Testes"

const SETTINGS = { css: "", width: "page", scheme: "claro", divider: 1, paddingTop: 40, paddingBottom: 40 }

const benefits = [
  { icon: "percent", title: "5% de desconto", text: "no pagamento via PIX" },
  { icon: "tag", title: "Até 45% OFF", text: "em ofertas selecionadas" },
  { icon: "box", title: "Preço de atacado", text: "em caixas e pacotes fechados" },
  { icon: "chat", title: "Atendimento no WhatsApp", text: "seg. a sex., das 9h às 17h" },
]

const categories = [
  "Mais vendidos",
  "Papelaria e Escritório",
  "Lavanderia e Limpeza",
  "Utilidades Domésticas",
  "Higiene Pessoal",
  "Ferramentas",
  "Bebidas",
  "Caixas Organizadoras",
  "Fitas Adesivas",
]

const benefitStrip = {
  id: "vit-benefits",
  type: "benefit-strip",
  blocks: benefits.map((b, i) => ({
    id: `vit-benefit-${i + 1}`,
    type: "benefit-item",
    hidden: false,
    settings: { icon: b.icon, title: b.title, text: b.text },
  })),
  hidden: false,
  settings: { ...SETTINGS, paddingTop: 24, paddingBottom: 24 },
}

const categoryCarousel = {
  id: "vit-categories",
  type: "category-carousel",
  blocks: categories.map((label, i) => ({
    id: `vit-category-${i + 1}`,
    type: "category-circle",
    hidden: false,
    settings: { label, image: "", link: "/store" },
  })),
  hidden: false,
  settings: { ...SETTINGS, heading: "Compre por categoria", linkLabel: "Ver todas as categorias", linkLink: "/categories" },
}

export default async function testesModulosHome({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve<ThemaModuleService>(THEMA_MODULE)

  const overview = await service.getOverview()
  const theme = [overview.main, ...overview.drafts].find((t) => t && t.name === THEME_NAME) ?? null
  if (!theme) {
    throw new Error(`Tema "${THEME_NAME}" não encontrado.`)
  }

  const { content } = await service.getThemeContent(theme.id)
  const next = JSON.parse(JSON.stringify(content)) as ThemeContent
  const home = next.templates.index ?? []
  const benefitIndex = home.findIndex((s) => s.type === "icons-with-text")
  const categoryIndex = home.findIndex((s) => s.type === "category-list")
  if (benefitIndex < 0 || categoryIndex < 0) {
    throw new Error("A página inicial não tem as seções de benefícios e de categorias para trocar.")
  }

  // Troca cada seção antiga pela nova, na mesma posição.
  home[benefitIndex] = benefitStrip as (typeof home)[number]
  home[categoryIndex] = categoryCarousel as (typeof home)[number]

  const saved = await service.saveContent({
    id: theme.id,
    baseVersion: content.version,
    content: next,
    force: false,
  })
  logger.info(`Tema "${THEME_NAME}": módulos de benefícios e categorias aplicados (versão ${saved.version}).`)
}
