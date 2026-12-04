import { buildAvallioContent } from "../seed"
import { validateContent } from "../validate"

const menu = (overrides: Record<string, unknown> = {}) => ({
  id: "menu-institucional",
  name: "Institucional",
  items: [{ id: "mi-1", label: "Quem Somos", link: "/about" }],
  ...overrides,
})

function withMenus(menus: unknown) {
  return validateContent({ ...JSON.parse(JSON.stringify(buildAvallioContent())), menus })
}

describe("menus do tema", () => {
  it("aceita menus com páginas internas e externas", () => {
    const checked = withMenus([
      menu(),
      menu({ id: "menu-politicas", name: "Políticas", items: [{ id: "mp-1", label: "Termos", link: "https://exemplo.com/termos" }] }),
    ])
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    expect(checked.content.menus.map((m) => m.name)).toEqual(["Institucional", "Políticas"])
  })

  it("tema sem menus começa com nenhum", () => {
    const content = JSON.parse(JSON.stringify(buildAvallioContent()))
    delete content.menus
    const checked = validateContent(content)
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    expect(checked.content.menus).toEqual([])
  })

  it("recusa link que não é caminho interno nem https", () => {
    const checked = withMenus([menu({ items: [{ id: "mi-1", label: "Quem Somos", link: "javascript:alert(1)" }] })])
    expect(checked.ok).toBe(false)
  })

  it("recusa dois menus com o mesmo identificador", () => {
    const checked = withMenus([menu(), menu({ name: "Outro" })])
    expect(checked.ok).toBe(false)
    if (checked.ok) return
    expect(checked.errors.join(" ")).toContain("identificador repetido")
  })

  it("recusa menu sem nome", () => {
    const checked = withMenus([menu({ name: "   " })])
    expect(checked.ok).toBe(false)
  })
})
