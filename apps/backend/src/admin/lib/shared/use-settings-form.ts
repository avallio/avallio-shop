import { toast } from "@medusajs/ui"
import { useCallback, useEffect, useMemo, useState } from "react"

/** Estado comum dos formulários do módulo: salvo x rascunho, erros, Salvar e Cancelar. */
export function useSettingsForm<T extends object>(
  load: () => Promise<T>,
  save: (v: T) => Promise<T>,
  validate: (v: T) => Record<string, string>,
  defaults: T
) {
  const [saved, setSaved] = useState<T | null>(null)
  const [draft, setDraft] = useState<T>(defaults)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    load()
      .then((s) => {
        setSaved(s)
        setDraft(s)
      })
      // readStore já avisou; o formulário segue carregando e não deixa salvar padrões falsos.
      .catch(() => {})
  }, [load])

  const dirty = useMemo(
    () => saved !== null && JSON.stringify(saved) !== JSON.stringify(draft),
    [saved, draft]
  )
  const errors = useMemo(() => validate(draft), [draft, validate])
  const set = useCallback(
    <K extends keyof T>(k: K, v: T[K]) =>
      setDraft((d) => ({ ...d, [k]: v })),
    []
  )

  const doSave = async () => {
    setSaving(true)
    try {
      const s = await save(draft)
      setSaved(s)
      setDraft(s)
      toast.success("Alterações salvas.")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.")
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    if (saved) {
      setDraft(saved)
    }
  }

  return {
    loaded: saved !== null,
    draft,
    setDraft,
    set,
    dirty,
    errors,
    hasErrors: Object.keys(errors).length > 0,
    saving,
    doSave,
    cancel,
  }
}
