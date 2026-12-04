import { ArrowDownTray, ArrowUpTray } from "@medusajs/icons"
import { Button, Container, Heading, Label, Text, toast } from "@medusajs/ui"
import { useState } from "react"
import { Link } from "react-router-dom"
import { IMPORT_COLUMNS, buildTemplateCsv } from "../../../lib/product-import/columns"

declare const __BACKEND_URL__: string | undefined

type ImportError = { line: number; field: string; message: string }

const ProdutosImportarPage = () => {
  const [file, setFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [errors, setErrors] = useState<ImportError[]>([])
  const [created, setCreated] = useState<number | null>(null)

  const downloadTemplate = () => {
    const blob = new Blob([buildTemplateCsv()], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "modelo-importacao-produtos.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const importFile = async () => {
    if (!file) return
    setImporting(true)
    setErrors([])
    setCreated(null)
    try {
      const res = await fetch(`${__BACKEND_URL__ || ""}/admin/produtos-importacao`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileContent: await file.text() }),
      })
      const body = await res.json().catch(() => ({}))
      if (res.status === 201) {
        setCreated(body.created)
        setFile(null)
        toast.success(`${body.created} produto(s) importado(s).`)
      } else if (res.status === 422 && Array.isArray(body.errors)) {
        setErrors(body.errors)
        toast.error("A planilha tem erros. Nenhum produto foi importado.")
      } else {
        toast.error(body.message || "Não foi possível importar a planilha.")
      }
    } catch {
      toast.error("Não foi possível importar a planilha.")
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/products" className="text-ui-fg-subtle hover:text-ui-fg-base">← Produtos</Link>
        <Heading level="h1" className="flex-1">Importar produtos</Heading>
      </div>

      <Container className="flex flex-col gap-y-4 px-6 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-y-1">
            <Heading level="h2">1. Baixe o modelo</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Uma linha por produto. Preencha as colunas, apague a linha de exemplo (SKU EXEMPLO-001) e salve como CSV.
              Use ponto e vírgula (;) como separador. Itens de uma lista, como diferenciais ou materiais, são separados por |.
            </Text>
          </div>
          <Button size="small" variant="secondary" onClick={downloadTemplate}>
            <ArrowDownTray /> Baixar modelo (CSV)
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-ui-fg-subtle">
                <th className="py-2 pr-4 font-medium">Coluna</th>
                <th className="py-2 pr-4 font-medium">Obrigatória</th>
                <th className="py-2 font-medium">O que preencher</th>
              </tr>
            </thead>
            <tbody>
              {IMPORT_COLUMNS.map((column) => (
                <tr key={column.name} className="border-t border-ui-border-base align-top">
                  <td className="py-2 pr-4 font-mono text-xs">{column.name}</td>
                  <td className="py-2 pr-4">{column.required ? "Sim" : "Não"}</td>
                  <td className="py-2 text-ui-fg-subtle">{column.help}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>

      <Container className="flex flex-col gap-y-4 px-6 py-4">
        <Heading level="h2">2. Envie a planilha</Heading>
        <div className="flex flex-col gap-y-2">
          <Label size="small" weight="plus" htmlFor="arquivo-importacao">Arquivo CSV</Label>
          <input
            id="arquivo-importacao"
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null)
              setErrors([])
              setCreated(null)
            }}
          />
        </div>
        <div>
          <Button size="small" onClick={importFile} disabled={!file} isLoading={importing}>
            <ArrowUpTray /> Importar produtos
          </Button>
        </div>

        {created !== null && (
          <Text size="small" className="text-ui-fg-interactive">
            {created} produto(s) importado(s). Eles estão na lista de produtos.
          </Text>
        )}

        {errors.length > 0 && (
          <div className="flex flex-col gap-y-2">
            <Text size="small" weight="plus" className="text-ui-fg-error">
              Corrija os erros abaixo e envie a planilha de novo. Nenhum produto foi criado.
            </Text>
            <ul className="flex flex-col gap-y-1 text-sm">
              {errors.map((error, i) => (
                <li key={i}>
                  <span className="font-medium">Linha {error.line}</span>
                  {error.field && <span className="font-mono text-xs"> ({error.field})</span>}: {error.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </div>
  )
}

export default ProdutosImportarPage
