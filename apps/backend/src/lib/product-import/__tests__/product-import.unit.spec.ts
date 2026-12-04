import { buildTemplateCsv, IMPORT_COLUMNS } from "../columns"
import { buildProducts, ImportContext } from "../build-products"
import { parseCsv } from "../csv"

const context: ImportContext = {
  salesChannelId: "sc_1",
  shippingProfileId: "sp_1",
  collectionIds: new Map([["verão", "pcol_1"]]),
  takenHandles: new Set(["ja-existe"]),
  takenSkus: new Set(["JA-1"]),
}

const csv = (...lines: string[]) => parseCsv(lines.join("\n"))

describe("importação de produtos", () => {
  it("o modelo tem cabeçalho e uma linha de exemplo, sem BOM duplicado no leitor", () => {
    const rows = parseCsv(buildTemplateCsv())
    expect(rows[0]).toEqual(IMPORT_COLUMNS.map((column) => column.name))
    expect(rows).toHaveLength(2)
  })

  it("lê aspas, quebras de linha dentro de célula e separador ponto e vírgula", () => {
    expect(parseCsv('a;b\r\n"x; ""y""";"linha\n2"\r\n')).toEqual([
      ["a", "b"],
      ['x; "y"', "linha\n2"],
    ])
  })

  it("cria um produto completo com metadados mova e atributos", () => {
    const { products, errors } = buildProducts(
      csv(
        "titulo;sku;preco_brl;estado;colecao;peso_kg;diferenciais;especificacoes;atacado;material;textura",
        "Óleo Relaxante;OLE-1;89,90;publicado;Verão;0,5;Vegano|Sem parabenos;Volume:250 ml|Validade:24 meses;12:70,00|6:80,50;Vegetal|Coco;Oleosa"
      ),
      context
    )

    expect(errors).toEqual([])
    expect(products).toHaveLength(1)
    const [{ product }] = products as any[]
    expect(product).toMatchObject({
      title: "Óleo Relaxante",
      handle: "oleo-relaxante",
      status: "published",
      collection_id: "pcol_1",
      shipping_profile_id: "sp_1",
      sales_channels: [{ id: "sc_1" }],
    })
    expect(product.variants[0]).toMatchObject({
      sku: "OLE-1",
      weight: 0.5,
      prices: [{ amount: 89.9, currency_code: "brl" }],
    })
    expect(product.metadata.mova.diferenciais).toBe("Vegano\nSem parabenos")
    expect(product.metadata.mova.especificacoes).toEqual([
      { label: "Volume", value: "250 ml" },
      { label: "Validade", value: "24 meses" },
    ])
    expect(product.metadata.mova.tiers).toEqual([
      { minQty: 6, unitPrice: 80.5 },
      { minQty: 12, unitPrice: 70 },
    ])
    expect(product.metadata.atributos).toEqual({
      material: ["Vegetal", "Coco"],
      oleo_base: [],
      area_corpo: [],
      ingredientes: [],
      textura: ["Oleosa"],
    })
  })

  it("aponta linha e coluna de cada erro e não gera produto nenhum", () => {
    const { products, errors } = buildProducts(
      csv(
        "titulo;sku;preco_brl;colecao;imagem_url",
        "Sem preço;NOVO-1;;;",
        "Repetido;NOVO-1;10;Inexistente;ftp://x",
        "Já existe;JA-1;10;;"
      ),
      context
    )

    expect(products).toEqual([])
    expect(errors).toEqual(
      expect.arrayContaining([
        { line: 2, field: "preco_brl", message: "Campo obrigatório." },
        { line: 3, field: "sku", message: 'SKU "NOVO-1" já está em uso.' },
        { line: 3, field: "colecao", message: 'Coleção "Inexistente" não encontrada.' },
        { line: 3, field: "imagem_url", message: "Use um link que comece com https://." },
        { line: 4, field: "titulo", message: 'Já existe um produto com o endereço "ja-existe".' },
      ])
    )
  })

  it("recusa planilha sem colunas obrigatórias", () => {
    const { errors } = buildProducts(csv("titulo;descricao", "Algo;x"), context)
    expect(errors).toEqual([
      { line: 1, field: "sku, preco_brl", message: "Colunas obrigatórias que faltam no cabeçalho." },
    ])
  })
})
