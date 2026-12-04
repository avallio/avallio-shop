import { PACKAGE_FORMAT, PACKAGE_VERSION, buildPackage, readPackage } from "../package"
import { buildAvallioContent } from "../seed"
import { validateContent } from "../validate"
describe("pacote de tema", () => {
  it("baixar e importar de novo devolve o mesmo conteúdo", () => {
    const seed = buildAvallioContent()
    const pkg = readPackage(JSON.parse(JSON.stringify(buildPackage("Meu tema", "v2", seed))))
    expect(pkg.ok).toBe(true)
    if (!pkg.ok) return
    expect(pkg.name).toBe("Meu tema")
    expect(pkg.versionLabel).toBe("v2")
    const checked = validateContent(pkg.content)
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    expect(checked.content).toEqual({ ...seed, version: 1 })
  })

  it("aceita tema gravado antes dos campos novos e completa com o padrão", () => {
    const seed = JSON.parse(JSON.stringify(buildAvallioContent()))
    delete seed.settings.discountBadge
    delete seed.settings.installments
    for (const s of seed.header) delete s.settings.logoPosition
    for (const b of seed.footer[0].blocks) delete b.settings.column
    for (const b of seed.templates.index[0].blocks) delete b.settings.eyebrow

    const checked = validateContent(seed)
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    expect(checked.content.settings.installments).toBe(0)
    expect(checked.content.settings.discountBadge).toBe(false)
  })

  it("recusa arquivo de outro formato e formato mais novo que o da loja", () => {
    expect(readPackage({ name: "x", content: {} }).ok).toBe(false)
    const newer = readPackage({ format: PACKAGE_FORMAT, formatVersion: PACKAGE_VERSION + 1, name: "x", content: {} })
    expect(newer.ok).toBe(false)
    if (newer.ok) return
    expect(newer.error).toContain("mais novo")
  })

  it("aceita tema antigo com configurações retiradas e descarta essas chaves", () => {
    const seed = JSON.parse(JSON.stringify(buildAvallioContent()))
    seed.settings.logoWidth = 180
    seed.settings.animations = true
    seed.settings.cartType = "drawer"

    const checked = validateContent(seed)
    expect(checked.ok).toBe(true)
    if (!checked.ok) return
    expect(checked.content.settings).not.toHaveProperty("logoWidth")
    expect(checked.content.settings).not.toHaveProperty("animations")
    expect(checked.content.settings).not.toHaveProperty("cartType")
  })

  it("recusa nome vazio e conteúdo ausente", () => {
    expect(readPackage({ format: PACKAGE_FORMAT, formatVersion: 1, name: "  ", content: {} }).ok).toBe(false)
    expect(readPackage({ format: PACKAGE_FORMAT, formatVersion: 1, name: "x" }).ok).toBe(false)
  })
})
