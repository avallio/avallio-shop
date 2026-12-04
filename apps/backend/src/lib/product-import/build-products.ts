import { IMPORT_COLUMNS } from "./columns"

export type ImportError = { line: number; field: string; message: string }

/** O que a API já sabe da loja: loja, entrega, coleções e o que já existe, para não duplicar. */
export type ImportContext = {
  salesChannelId: string
  shippingProfileId: string
  /** Título da coleção em minúsculas → id. */
  collectionIds: Map<string, string>
  takenHandles: Set<string>
  takenSkus: Set<string>
}

const CURRENCY_CODE = "brl"
const OPTION_TITLE = "Default option"
const OPTION_VALUE = "Default option value"
const ATTRIBUTE_KEYS = ["material", "oleo_base", "area_corpo", "ingredientes", "textura"]

const normalizeHeader = (value: string) =>
  value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "_")

const slugify = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")

/** Aceita "19,90" e "19.90". Com vírgula, o ponto é separador de milhar. */
const parseNumber = (text: string) => {
  const trimmed = text.trim()
  return Number(trimmed.includes(",") ? trimmed.replace(/\./g, "").replace(",", ".") : trimmed)
}

const isNonNegative = (value: number) => Number.isFinite(value) && value >= 0

/** Valores de uma coluna com várias respostas separadas por |. */
const splitList = (text: string) => text.split("|").map((item) => item.trim()).filter(Boolean)

/**
 * Transforma as linhas do CSV em produtos. Se houver qualquer erro, nada é criado:
 * a lista de erros aponta a linha e a coluna.
 */
export const buildProducts = (rows: string[][], context: ImportContext) => {
  const errors: ImportError[] = []
  const products: { line: number; product: Record<string, unknown> }[] = []
  const [headerRow = [], ...dataRows] = rows
  const header = headerRow.map(normalizeHeader)

  const missing = IMPORT_COLUMNS.filter((column) => column.required && !header.includes(column.name)).map(
    (column) => column.name
  )
  if (missing.length) {
    return {
      products,
      errors: [{ line: 1, field: missing.join(", "), message: "Colunas obrigatórias que faltam no cabeçalho." }],
    }
  }

  const seenSkus = new Set<string>()
  const seenHandles = new Set<string>()

  dataRows.forEach((cells, index) => {
    if (cells.every((cell) => cell.trim() === "")) return

    const line = index + 2
    // Colunas opcionais que faltam no cabeçalho continuam vazias.
    const row: Record<string, string> = {
      ...Object.fromEntries(IMPORT_COLUMNS.map((column) => [column.name, ""])),
      ...Object.fromEntries(header.map((name, i) => [name, (cells[i] ?? "").trim()])),
    }
    const fail = (field: string, message: string) => errors.push({ line, field, message })

    const title = row.titulo
    const handle = slugify(row.handle || title)
    if (!title) fail("titulo", "Campo obrigatório.")
    else if (!handle) fail("titulo", "Não dá para gerar o endereço do produto a partir deste título.")
    else if (context.takenHandles.has(handle) || seenHandles.has(handle)) {
      fail("titulo", `Já existe um produto com o endereço "${handle}".`)
    }
    seenHandles.add(handle)

    const sku = row.sku
    if (!sku) fail("sku", "Campo obrigatório.")
    else if (context.takenSkus.has(sku) || seenSkus.has(sku)) fail("sku", `SKU "${sku}" já está em uso.`)
    seenSkus.add(sku)

    const price = row.preco_brl ? parseNumber(row.preco_brl) : NaN
    if (!row.preco_brl) fail("preco_brl", "Campo obrigatório.")
    else if (!isNonNegative(price)) fail("preco_brl", "Valor inválido.")

    const status = row.estado.toLowerCase() || "rascunho"
    if (!["rascunho", "publicado"].includes(status)) fail("estado", 'Use "rascunho" ou "publicado".')

    let collectionId: string | undefined
    if (row.colecao) {
      collectionId = context.collectionIds.get(row.colecao.toLowerCase())
      if (!collectionId) fail("colecao", `Coleção "${row.colecao}" não encontrada.`)
    }

    if (row.imagem_url && !/^https?:\/\//i.test(row.imagem_url)) fail("imagem_url", "Use um link que comece com https://.")

    const dimensions: Record<string, number | undefined> = {}
    for (const [field, key] of [
      ["peso_kg", "weight"],
      ["comprimento_cm", "length"],
      ["largura_cm", "width"],
      ["altura_cm", "height"],
    ] as const) {
      if (!row[field]) continue
      const value = parseNumber(row[field])
      if (isNonNegative(value)) dimensions[key] = value
      else fail(field, "Valor inválido.")
    }

    const especificacoes = splitList(row.especificacoes).flatMap((item) => {
      const [label, ...rest] = item.split(":")
      const value = rest.join(":").trim()
      if (!label.trim() || !value) {
        fail("especificacoes", `"${item}" precisa estar no formato Campo:Valor.`)
        return []
      }
      return [{ label: label.trim(), value }]
    })

    const atacado = splitList(row.atacado).flatMap((item) => {
      const [quantity, unitPrice] = item.split(":").map((part) => parseNumber(part ?? ""))
      if (!Number.isInteger(quantity) || quantity < 1 || !isNonNegative(unitPrice)) {
        fail("atacado", `"${item}" precisa estar no formato Quantidade:Preço.`)
        return []
      }
      return [{ minQty: quantity, unitPrice }]
    })
    atacado.sort((a, b) => a.minQty - b.minQty)

    const atributos = Object.fromEntries(
      ATTRIBUTE_KEYS.map((key) => [key, splitList(row[key] ?? "")])
    )

    const imageUrl = row.imagem_url || undefined

    products.push({ line, product: {
      title,
      handle,
      description: row.descricao || undefined,
      status: status === "publicado" ? "published" : "draft",
      thumbnail: imageUrl,
      images: imageUrl ? [{ url: imageUrl }] : [],
      shipping_profile_id: context.shippingProfileId,
      sales_channels: [{ id: context.salesChannelId }],
      collection_id: collectionId,
      options: [{ title: OPTION_TITLE, values: [OPTION_VALUE] }],
      variants: [
        {
          title,
          sku,
          options: { [OPTION_TITLE]: OPTION_VALUE },
          prices: [{ amount: price, currency_code: CURRENCY_CODE }],
          ...dimensions,
        },
      ],
      // Mesmo formato que as telas de produto leem: metadata.mova e metadata.atributos.
      metadata: {
        mova: {
          tiers: atacado,
          descricao: row.descricao,
          diferenciais: splitList(row.diferenciais).join("\n"),
          especificacoes,
          garantia: row.garantia,
          trocas: row.trocas,
          unidade: row.unidade,
          embalagem: row.embalagem,
        },
        atributos,
      },
    } })
  })

  return { products: errors.length ? [] : products, errors }
}
