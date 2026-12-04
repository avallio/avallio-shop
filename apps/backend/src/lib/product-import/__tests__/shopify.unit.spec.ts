import { IMPORT_COLUMNS } from "../columns"
import { buildProducts, ImportContext } from "../build-products"
import { parseCsv } from "../csv"
import { fromShopifyExport, isShopifyExport } from "../shopify"

const context: ImportContext = {
  salesChannelId: "sc_1",
  shippingProfileId: "sp_1",
  collectionIds: new Map(),
  takenHandles: new Set(),
  takenSkus: new Set(),
}

const SHOPIFY_HEADER =
  "Handle,Title,Body (HTML),Vendor,Product Category,Type,Tags,Published,Option1 Name,Option1 Value,Variant SKU,Variant Grams,Variant Price,Image Src,Status"

describe("importação no formato de export do Shopify", () => {
  it("reconhece o cabeçalho do Shopify e não mexe em planilha do modelo da loja", () => {
    expect(isShopifyExport(SHOPIFY_HEADER.split(","))).toBe(true)

    const modelo = parseCsv("titulo;sku;preco_brl\r\nÓleo;OLE-1;89,90")
    expect(fromShopifyExport(modelo)).toBe(modelo)
  })

  it("converte cada linha para o modelo, com SKU vindo do Handle e status active como publicado", () => {
    const rows = parseCsv(
      [
        SHOPIFY_HEADER,
        'maleta-preta-1l,Maleta Preta 1 Litro,"<p>Organizador.</p><ul><li>Plástico</li><li>Marca: X &amp; Y</li></ul>",Arqplast,,,"area:residencia",true,Título,Padrão,,0,4.03,https://cdn.example.com/a.jpg,active',
      ].join("\n")
    )

    const [header, line] = fromShopifyExport(rows)
    expect(header).toEqual(IMPORT_COLUMNS.map((column) => column.name))
    expect(line).toEqual(expect.arrayContaining(["Maleta Preta 1 Litro", "maleta-preta-1l", "4.03", "publicado"]))

    const { products, errors } = buildProducts(fromShopifyExport(rows), context)
    expect(errors).toEqual([])
    const [{ product }] = products as any[]
    expect(product).toMatchObject({
      title: "Maleta Preta 1 Litro",
      handle: "maleta-preta-1l",
      status: "published",
      thumbnail: "https://cdn.example.com/a.jpg",
      description: "Organizador.\nPlástico\nMarca: X & Y",
    })
    expect(product.variants[0]).toMatchObject({ sku: "maleta-preta-1l", prices: [{ amount: 4.03, currency_code: "brl" }] })
    expect(product.variants[0].weight).toBeUndefined()
  })

  it("usa o SKU da variante quando existe e converte gramas em kg", () => {
    const rows = parseCsv(
      [SHOPIFY_HEADER, "caixa,Caixa,,Mova,,,,true,Title,Default Title,CX-9,500,10.5,,draft"].join("\n")
    )
    const { products, errors } = buildProducts(fromShopifyExport(rows), context)
    expect(errors).toEqual([])
    const [{ product }] = products as any[]
    expect(product.status).toBe("draft")
    expect(product.variants[0]).toMatchObject({ sku: "CX-9", weight: 0.5 })
  })

  it("linha de continuação (sem título) não cria produto e mantém o número da linha", () => {
    const rows = parseCsv(
      [
        SHOPIFY_HEADER,
        "a,A,,,,,,true,Title,Default Title,,0,1,https://cdn.example.com/1.jpg,active",
        ",,,,,,,,,,,,,https://cdn.example.com/2.jpg,active",
        "b,B,,,,,,true,Title,Default Title,,0,,,active",
      ].join("\n")
    )

    const { products, errors } = buildProducts(fromShopifyExport(rows), context)
    expect(products).toHaveLength(0)
    expect(errors).toEqual([{ line: 4, field: "preco_brl", message: "Campo obrigatório." }])
  })
})
