import { storeProductImage } from "../images"

const fakeFiles = () => {
  const created: any[] = []
  return {
    created,
    service: {
      createFiles: async (files: any[]) => {
        created.push(...files)
        return files.map((file) => ({ ...file, url: `https://loja.test/static/${file.filename}` }))
      },
    } as any,
  }
}

const respond = (body: Buffer, init: { status?: number; type?: string }) =>
  new Response(new Uint8Array(body), { status: init.status ?? 200, headers: { "content-type": init.type ?? "image/jpeg" } })

describe("imagens da importação", () => {
  const originalFetch = global.fetch
  afterEach(() => {
    global.fetch = originalFetch
  })

  it("baixa a imagem e guarda como arquivo público", async () => {
    global.fetch = jest.fn(async () => respond(Buffer.from("abc"), { type: "image/png; charset=binary" })) as any
    const { service, created } = fakeFiles()

    const url = await storeProductImage(service, "https://cdn.test/a.png", "oleo")

    expect(url).toMatch(/^https:\/\/loja\.test\/static\/oleo-[a-f0-9]{8}\.png$/)
    expect(created[0]).toMatchObject({ mimeType: "image/png", content: Buffer.from("abc").toString("base64"), access: "public" })
  })

  it("recusa link que não é imagem", async () => {
    global.fetch = jest.fn(async () => respond(Buffer.from("<html>"), { type: "text/html" })) as any
    await expect(storeProductImage(fakeFiles().service, "https://cdn.test/x", "x")).rejects.toThrow("não aponta para uma imagem")
  })

  it("recusa resposta de erro do site", async () => {
    global.fetch = jest.fn(async () => respond(Buffer.from(""), { status: 404 })) as any
    await expect(storeProductImage(fakeFiles().service, "https://cdn.test/x", "x")).rejects.toThrow("respondeu 404")
  })

  it("recusa imagem maior que 5 MB", async () => {
    global.fetch = jest.fn(async () => respond(Buffer.alloc(5 * 1024 * 1024 + 1), {})) as any
    await expect(storeProductImage(fakeFiles().service, "https://cdn.test/x", "x")).rejects.toThrow("passa de 5 MB")
  })
})
