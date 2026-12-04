import { blockDef, sectionDef } from "../schema"

describe("módulos de faixa de benefícios e categorias em círculos", () => {
  it("a faixa de benefícios aceita itens de benefício, dentro do template", () => {
    const strip = sectionDef("benefit-strip")
    expect(strip?.allowedIn).toEqual(["template"])
    expect(strip?.blocks?.types).toEqual(["benefit-item"])
    expect(blockDef("benefit-item")?.fields.map((f) => f.id)).toEqual(["icon", "title", "text"])
  })

  it("as categorias em círculos aceitam foto redonda e link por categoria", () => {
    const carousel = sectionDef("category-carousel")
    expect(carousel?.allowedIn).toEqual(["template"])
    expect(carousel?.blocks?.types).toEqual(["category-circle"])
    const circle = blockDef("category-circle")
    expect(circle?.fields.find((f) => f.id === "image")?.kind).toBe("logo")
    expect(circle?.fields.find((f) => f.id === "link")?.kind).toBe("link")
  })

  it("o seletor de ícones tem os ícones da faixa de benefícios", () => {
    const icon = blockDef("benefit-item")?.fields.find((f) => f.id === "icon")
    const values = icon && icon.kind === "select" ? icon.options.map((o) => o.value) : []
    expect(values).toEqual(expect.arrayContaining(["tag", "percent", "box", "chat"]))
  })
})
