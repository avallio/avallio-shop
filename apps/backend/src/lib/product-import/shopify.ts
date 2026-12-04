import { IMPORT_COLUMNS } from "./columns"

// Export de produtos do Shopify: uma linha por variante/imagem, com o Handle em todas.
// Converte para as colunas do modelo da loja, mantendo uma linha de saída para cada linha
// de entrada, para que o número da linha no erro continue batendo com o arquivo enviado.

const HTML_ENTITIES: Record<string, string> = { "&amp;": "&", "&nbsp;": " ", "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">" }

const htmlToText = (html: string) =>
  html
    .replace(/<\/(p|li|h\d)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, (entity) => HTML_ENTITIES[entity.toLowerCase()] ?? entity)
    .replace(/\n\s*\n/g, "\n")
    .trim()

export const isShopifyExport = (header: string[]) => header.includes("Handle") && header.includes("Variant Price")

/** Devolve as linhas no formato do modelo da loja. Se o arquivo não for do Shopify, devolve sem mexer. */
export const fromShopifyExport = (rows: string[][]): string[][] => {
  const [header = [], ...dataRows] = rows
  if (!isShopifyExport(header)) return rows

  const pick = (cells: string[], name: string) => (cells[header.indexOf(name)] ?? "").trim()

  return [
    IMPORT_COLUMNS.map((column) => column.name),
    ...dataRows.map((cells) => {
      const title = pick(cells, "Title")
      // Linha sem título é continuação do produto (outra imagem ou variante): não cria nada.
      if (!title) return []

      const grams = Number(pick(cells, "Variant Grams"))
      const weightKg = grams > 0 ? String(grams / 1000) : ""

      const values: Record<string, string> = {
        titulo: title,
        // Handle do Shopify é único por produto (títulos podem repetir), e mantém os links antigos.
        handle: pick(cells, "Handle"),
        // O Shopify não exige SKU. Sem SKU, usa o Handle, que já é único na loja.
        sku: pick(cells, "Variant SKU") || pick(cells, "Handle"),
        preco_brl: pick(cells, "Variant Price"),
        estado: pick(cells, "Status") === "active" ? "publicado" : "rascunho",
        descricao: htmlToText(pick(cells, "Body (HTML)")),
        imagem_url: pick(cells, "Image Src"),
        peso_kg: weightKg,
      }

      return IMPORT_COLUMNS.map((column) => values[column.name] ?? "")
    }),
  ]
}
