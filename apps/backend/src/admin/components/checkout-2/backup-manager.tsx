import { Button, Text, toast, usePrompt } from "@medusajs/ui"
import { useState } from "react"
import {
  BACKUP_KEYS,
  BACKUP_MAX_BYTES,
  applyBackup,
  buildBackup,
  clearAll,
  parseBackup,
  type BackupFile,
} from "../../lib/checkout-2/backup"
import { HelpText, Section } from "./fields"
import { EditorColumn } from "./page-layout"

type PendingImport = {
  data: Record<string, object>
  ignored: string[]
  name: string
}

export const BackupManager = () => {
  const [pending, setPending] = useState<PendingImport | null>(null)
  const prompt = usePrompt()

  const exportNow = async () => {
    let file: BackupFile
    try {
      file = await buildBackup()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível exportar.")
      return
    }
    const count = Object.keys(file.data).length
    const blob = new Blob([JSON.stringify(file, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `backup-checkout-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(
      count
        ? `Backup gerado com ${count} área(s) de configuração.`
        : "Nada foi configurado ainda: o backup saiu vazio."
    )
  }

  const pick = async (file?: File) => {
    setPending(null)
    if (!file) {
      return
    }
    if (file.size > BACKUP_MAX_BYTES) {
      toast.error("O arquivo passa de 5 MB.")
      return
    }
    const result = parseBackup(await file.text())
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setPending({ data: result.data, ignored: result.ignored, name: file.name })
  }

  const confirmImport = async () => {
    if (!pending) {
      return
    }
    try {
      await applyBackup(pending.data)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível importar.")
      return
    }
    toast.success(
      `Importado: ${Object.keys(pending.data).length} área(s) restaurada(s). Abra as telas para ver os valores.`
    )
    setPending(null)
  }

  const clear = async () => {
    const confirmed = await prompt({
      title: "Apagar todas as configurações?",
      description:
        "Remove as configurações da loja para todos os administradores e volta aos padrões. Não dá para desfazer; exporte um backup antes.",
      confirmText: "Apagar tudo",
      cancelText: "Voltar",
    })
    if (confirmed) {
      try {
        await clearAll()
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Não foi possível apagar.")
        return
      }
      toast.success("Configurações apagadas. As telas voltam aos padrões.")
    }
  }

  return (
    <EditorColumn>
      <Section title="Exportar">
        <HelpText>
          Gera um arquivo .json com todas as configurações do checkout. Não
          inclui senhas nem chaves de gateway, porque o módulo nunca as guarda.
        </HelpText>
        <div>
          <Button size="small" variant="secondary" onClick={exportNow}>
            Baixar backup
          </Button>
        </div>
      </Section>

      <Section title="Importar">
        <HelpText>
          Substitui as configurações atuais pelas do arquivo. Só arquivos
          gerados por este editor são aceitos, inclusive os exportados pelo
          editor antigo da porta 3100.
        </HelpText>
        <input
          type="file"
          accept="application/json,.json"
          aria-label="Arquivo de backup"
          className="txt-compact-small text-ui-fg-subtle"
          onChange={(e) => {
            pick(e.target.files?.[0])
            e.target.value = ""
          }}
        />
        {pending && (
          <div
            role="status"
            className="bg-ui-bg-component shadow-borders-base flex flex-col gap-y-3 rounded-md p-4"
          >
            <Text size="small">
              <b>{pending.name}</b>: {Object.keys(pending.data).length} área(s)
              reconhecida(s)
              {pending.ignored.length > 0 &&
                `, ${pending.ignored.length} item(ns) ignorado(s)`}
              . Isso vai substituir o que existe hoje.
            </Text>
            <div className="flex gap-x-2">
              <Button size="small" onClick={confirmImport}>
                Substituir configurações
              </Button>
              <Button
                size="small"
                variant="secondary"
                onClick={() => setPending(null)}
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </Section>

      <Section title="Apagar tudo">
        <HelpText>
          As configurações valem para todos os administradores da loja.{" "}
          {BACKUP_KEYS.length} áreas de configuração são cobertas.
        </HelpText>
        <div>
          <Button size="small" variant="danger" onClick={clear}>
            Apagar configurações
          </Button>
        </div>
      </Section>
    </EditorColumn>
  )
}
