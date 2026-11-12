import { toast } from "@medusajs/ui"
import { useCallback, useEffect, useRef, useState } from "react"
import { readStore, writeStore } from "./storage"

/** Estado que salva a cada alteração (listas com ações por linha). */
export function usePersisted<T extends object>(key: string, defaults: T) {
  const [value, setValue] = useState<T | null>(null)
  const latest = useRef<T | null>(null)
  const confirmed = useRef<T | null>(null)
  const queue = useRef<Promise<void>>(Promise.resolve())

  const apply = (v: T) => {
    latest.current = v
    setValue(v)
  }

  useEffect(() => {
    readStore(key, defaults)
      .then((v) => {
        confirmed.current = v
        apply(v)
      })
      // readStore já avisou; a tela segue carregando em vez de mostrar padrões falsos.
      .catch(() => {})
  }, [key])

  const update = useCallback(
    (fn: (v: T) => T) => {
      if (!latest.current) {
        return
      }
      const next = fn(latest.current)
      apply(next)
      // Em fila, para cliques rápidos chegarem ao backend na ordem em que aconteceram.
      queue.current = queue.current.then(async () => {
        try {
          await writeStore(key, next)
          confirmed.current = next
        } catch (e) {
          toast.error(
            e instanceof Error ? e.message : "Não foi possível salvar."
          )
          apply(confirmed.current as T)
        }
      })
    },
    [key]
  )

  return [value, update] as const
}

export const newId = () =>
  "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Date.now() + Math.random())
