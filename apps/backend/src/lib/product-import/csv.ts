/**
 * Lê um CSV com aspas. Detecta o separador pela primeira linha: ";" (Excel em português) ou ",".
 * Devolve todas as linhas, inclusive as vazias, para que o número da linha do erro bata com o arquivo.
 */
export const parseCsv = (text: string): string[][] => {
  const source = text.replace(/^﻿/, "")
  const separator = source.split(/\r?\n/, 1)[0].includes(";") ? ";" : ","
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false

  for (let i = 0; i < source.length; i++) {
    const char = source[i]

    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        cell += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === separator) {
      row.push(cell)
      cell = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else {
      cell += char
    }
  }

  if (cell !== "" || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }

  return rows
}
