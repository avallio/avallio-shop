import { readFileSync } from "fs"
import { join } from "path"
import { readPackage } from "../package"
import type { ThemeContent } from "../types"
import { validateContent } from "../validate"

const FILE = join(__dirname, "..", "themes", "vitrine.json")
const raw = readFileSync(FILE, "utf8")

function loadContent(): ThemeContent {
  const pkg = readPackage(JSON.parse(raw))
  if (!pkg.ok) throw new Error(pkg.error)
  return pkg.content as unknown as ThemeContent
}

describe("tema vitrine", () => {
  it("é um pacote válido e passa na validação da loja", () => {
    const checked = validateContent(loadContent())
    expect(checked.ok).toBe(true)
  })

  it("não traz nenhum texto da marca original", () => {
    expect(raw).not.toMatch(/mova/i)
    expect(raw).not.toMatch(/CNPJ/i)
    expect(raw).not.toMatch(/wa\.me/i)
    expect(raw).not.toMatch(/movaecommerce/i)
  })

  it("liga o modelo vitrine", () => {
    const content = loadContent()
    expect(content.settings.pageLayout).toBe("vitrine")
  })

  it("monta o cabeçalho com aviso em destaque, logo e busca", () => {
    const content = loadContent()
    const announcement = content.header.find((s) => s.type === "announcement-bar")
    const header = content.header.find((s) => s.type === "header")
    expect(announcement).toBeDefined()
    expect(header).toBeDefined()
    if (!announcement || !header) return

    expect(announcement.settings.scheme).toBe("destaque")
    expect(announcement.blocks[0].settings.text).toBe("Até 45% OFF + Frete Grátis!")
    expect(header.settings.logoText).toBe("LOJA")
    expect(header.settings.search).toBe(true)
    expect(header.settings.logoPosition).toBe("left")
  })

  it("tem a linha de categorias na ordem da imagem", () => {
    const content = loadContent()
    const header = content.header.find((s) => s.type === "header")
    expect(header).toBeDefined()
    if (!header) return

    const labels = header.blocks.map((b) => b.settings.label)
    expect(labels).toEqual([
      "Mais vendidos",
      "Papelaria e Escritório",
      "Lavanderia e Limpeza",
      "Utilidades Domésticas",
      "Higiene Pessoal",
      "Ferramentas",
      "Bebidas",
    ])
    for (const block of header.blocks) {
      expect(block.type).toBe("menu-link")
      expect(String(block.settings.link)).toMatch(/^\//)
    }
  })

  it("usa só esquemas de cor que existem", () => {
    const content = loadContent()
    const ids = content.colorSchemes.map((s) => s.id)
    for (const section of content.header) {
      expect(ids).toContain(section.settings.scheme)
    }
    expect(ids).toContain("destaque")
  })

  it("recusa o modelo antigo de nome mova", () => {
    const content = JSON.parse(JSON.stringify(loadContent()))
    content.settings.pageLayout = "mova"
    expect(validateContent(content).ok).toBe(false)
  })
})
