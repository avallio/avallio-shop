// Colunas da planilha de importação de produtos. Usado pela tela (modelo para baixar) e pela API (leitura).

export type ImportColumn = {
  name: string
  required?: boolean
  help: string
  example: string
}

export const IMPORT_COLUMNS: ImportColumn[] = [
  { name: "titulo", required: true, help: "Nome do produto. Também vira o endereço da página.", example: "Óleo de massagem relaxante" },
  { name: "sku", required: true, help: "Código único do produto. Não pode repetir.", example: "EXEMPLO-001" },
  { name: "preco_brl", required: true, help: "Preço em reais. Aceita vírgula ou ponto.", example: "89,90" },
  { name: "estado", help: "rascunho (padrão) ou publicado.", example: "rascunho" },
  { name: "descricao", help: "Texto da descrição do produto.", example: "Óleo leve que hidrata e relaxa a musculatura." },
  { name: "colecao", help: "Título de uma coleção já cadastrada na loja.", example: "Verão" },
  { name: "imagem_url", help: "Link público (https://) de uma imagem do produto.", example: "https://exemplo.com/oleo.jpg" },
  { name: "peso_kg", help: "Peso da embalagem em kg.", example: "0,5" },
  { name: "comprimento_cm", help: "Comprimento da embalagem em cm.", example: "10" },
  { name: "largura_cm", help: "Largura da embalagem em cm.", example: "6" },
  { name: "altura_cm", help: "Altura da embalagem em cm.", example: "12" },
  { name: "unidade", help: "Unidade de venda, como aparece para o cliente.", example: "por frasco (250 ml)" },
  { name: "embalagem", help: "Descrição da embalagem.", example: "Frasco de vidro com tampa de rosca" },
  { name: "diferenciais", help: "Um item por diferencial. Separe os itens com |.", example: "Sem parabenos|Vegano" },
  { name: "especificacoes", help: "Pares Campo:Valor separados por |.", example: "Volume:250 ml|Validade:24 meses" },
  { name: "garantia", help: "Texto da garantia.", example: "Garantia de 7 dias." },
  { name: "trocas", help: "Texto sobre trocas e devoluções.", example: "Troca em até 30 dias." },
  { name: "atacado", help: "Faixas Quantidade:Preço unitário separadas por |. A última faixa vale para quantidades maiores.", example: "6:12,50|12:11,00" },
  { name: "material", help: "Valores separados por |. Atributo da categoria.", example: "Vegetal" },
  { name: "oleo_base", help: "Valores separados por |. Atributo da categoria.", example: "Coco" },
  { name: "area_corpo", help: "Valores separados por |. Atributo da categoria.", example: "Costas|Pernas" },
  { name: "ingredientes", help: "Valores separados por |. Atributo da categoria.", example: "Manteiga de karité" },
  { name: "textura", help: "Valores separados por |. Atributo da categoria.", example: "Oleosa" },
  { name: "handle", help: "Endereço da página. Precisa ser único. Se vazio, é gerado a partir do título.", example: "oleo-de-massagem-relaxante" },
]

const escapeCell = (value: string) => (/[";\r\n"]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

/** CSV com ponto e vírgula (Excel em português) e BOM, para o Excel abrir com acentos certos. */
export const buildTemplateCsv = () => {
  const header = IMPORT_COLUMNS.map((column) => column.name).join(";")
  const example = IMPORT_COLUMNS.map((column) => escapeCell(column.example)).join(";")
  return `﻿${header}\r\n${example}\r\n`
}
