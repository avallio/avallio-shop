import { blockDef, sectionDef } from "../schema"
import { isLegacyImage, isSafeLogo } from "../url"

describe("imagem do slide e do fundo é upload", () => {
  it("o slide de apresentação usa upload, sem lista de imagens prontas", () => {
    const slide = blockDef("slide")
    const image = slide?.fields.find((f) => f.id === "image")
    expect(image?.kind).toBe("logo")
    expect(isSafeLogo("data:image/jpeg;base64,/9j/4AAQ")).toBe(true)
  })

  it("temas salvos com imagens prontas antigas continuam válidos", () => {
    expect(isLegacyImage("ph:blue")).toBe(true)
    expect(isLegacyImage("product:2")).toBe(true)
  })
})

describe("imagens de fundo do destaque de abertura", () => {
  it("o destaque aceita blocos de imagem de fundo", () => {
    expect(sectionDef("hero")?.blocks?.types).toEqual(["bg-slide"])
  })

  it("cada imagem de fundo tem um campo de imagem", () => {
    const slide = blockDef("bg-slide")
    expect(slide?.fields.map((f) => f.id)).toEqual(["image", "imageMobile"])
  })
})
