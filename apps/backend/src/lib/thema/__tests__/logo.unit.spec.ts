import { SETTINGS_GROUPS } from "../schema"
import { isSafeLogo } from "../url"

describe("configurações do tema", () => {
  const fields = SETTINGS_GROUPS.flatMap((g) => g.fields)

  it("tem o favicon em Logo e nome, com tamanho pequeno", () => {
    expect(fields.find((f) => f.id === "favicon")).toMatchObject({ kind: "logo", maxSide: 64 })
  })

  it("não tem mais o campo Nome da loja", () => {
    expect(fields.some((f) => f.id === "storeName")).toBe(false)
  })
})

describe("logo do tema", () => {
  it("aceita ausência de logo e PNG ou JPG em data URL", () => {
    expect(isSafeLogo("")).toBe(true)
    expect(isSafeLogo("data:image/png;base64,iVBORw0KGgo=")).toBe(true)
    expect(isSafeLogo("data:image/jpeg;base64,/9j/4AAQ")).toBe(true)
  })

  it("recusa outros formatos e textos que não são imagem", () => {
    expect(isSafeLogo("data:image/svg+xml;base64,PHN2Zz4=")).toBe(false)
    expect(isSafeLogo("https://exemplo.com/logo.png")).toBe(false)
    expect(isSafeLogo("LOJA")).toBe(false)
  })

  it("aceita logo grande, sem limite de tamanho por arquivo", () => {
    const bigPng = `data:image/png;base64,${"A".repeat(2_000_000)}`
    expect(isSafeLogo(bigPng)).toBe(true)
  })
})
