import { sanitizeHtml } from "../html"
import { buildPackage, readPackage } from "../package"
import { buildAvallioContent } from "../seed"
import { validateContent } from "../validate"

describe("tema Avallio", () => {
  it("o conteúdo inicial passa na validação do editor", () => {
    const checked = validateContent(buildAvallioContent())
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    const types = checked.content.templates.index.map((s) => s.type)
    expect(types).toEqual([
      "hero",
      "icons-with-text",
      "category-list",
      "product-grid",
      "banner-pair",
      "product-grid",
      "image-with-text",
      "testimonials",
      "faq",
      "newsletter",
    ])
  })

  it("exportar e importar de novo devolve o mesmo conteúdo", () => {
    const seed = buildAvallioContent()
    const pkg = readPackage(JSON.parse(JSON.stringify(buildPackage("Avallio", "v1", seed))))
    expect(pkg.ok).toBe(true)
    if (!pkg.ok) return
    const checked = validateContent(pkg.content)
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    expect(checked.content).toEqual({ ...seed, version: 1 })
  })

  it("aceita CSS da loja e HTML personalizado, mas limpa o que é perigoso", () => {
    const content = buildAvallioContent()
    content.settings.customCss = "h1{letter-spacing:-0.02em}"
    content.templates.index.push({
      id: "html-1",
      type: "custom-html",
      hidden: false,
      blocks: [],
      settings: { html: '<p onclick="x()">Oi</p><script>alert(1)</script><a href="javascript:void(0)">x</a>' },
    })
    const checked = validateContent(content)
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    const html = sanitizeHtml(String(checked.content.templates.index.at(-1)!.settings.html))
    expect(html).toBe("<p>Oi</p><a>x</a>")
  })
})
