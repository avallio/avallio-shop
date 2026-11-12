"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

/**
 * Liga a página de pré-visualização ao editor de temas do painel, que a mostra num iframe.
 * Clicar numa seção ou bloco avisa o editor; o editor manda realçar, rolar até uma seção ou recarregar.
 * Links não navegam: a prévia é só para olhar.
 */
export default function PreviewBridge({ origin }: { origin: string }) {
  const router = useRouter()

  useEffect(() => {
    const post = (message: unknown) => window.parent.postMessage(message, origin)

    const style = document.createElement("style")
    style.textContent = `
      [data-thema-inspect] section[id^="sec-"]{cursor:pointer}
      [data-thema-inspect] section[id^="sec-"]:hover{outline:1px solid #3b82f6;outline-offset:-1px}
      section[id^="sec-"][data-selected]{outline:2px solid #3b82f6;outline-offset:-2px}
      [data-thema-inspect] [data-block-id]:hover{outline:1px dashed #3b82f6;outline-offset:2px}
      [data-block-id][data-selected]{outline:2px solid #3b82f6;outline-offset:2px}
    `
    document.head.appendChild(style)

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element
      // Links e botões não fazem nada na prévia.
      if (target.closest("a, button, summary") && !target.closest("summary")) {
        e.preventDefault()
      }
      if (!document.body.hasAttribute("data-thema-inspect")) {
        return
      }
      const section = target.closest<HTMLElement>('section[id^="sec-"]')
      if (!section) {
        return
      }
      const block = target.closest<HTMLElement>("[data-block-id]")
      post({ type: "thema:select", sectionId: section.id.slice(4), blockId: block?.dataset.blockId })
    }

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || typeof e.data !== "object" || !e.data) {
        return
      }
      const data = e.data as { type?: string; sectionId?: string; blockId?: string; inspect?: boolean }
      if (data.type === "thema:refresh") {
        router.refresh()
      } else if (data.type === "thema:scroll" && data.sectionId) {
        document.getElementById(`sec-${data.sectionId}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })
      } else if (data.type === "thema:selection") {
        document.querySelectorAll("[data-selected]").forEach((el) => el.removeAttribute("data-selected"))
        if (data.sectionId) {
          document.getElementById(`sec-${data.sectionId}`)?.setAttribute("data-selected", "")
        }
        if (data.blockId) {
          document.querySelector(`[data-block-id="${CSS.escape(data.blockId)}"]`)?.setAttribute("data-selected", "")
        }
      } else if (data.type === "thema:inspect") {
        document.body.toggleAttribute("data-thema-inspect", data.inspect !== false)
      }
    }

    const onKey = (e: KeyboardEvent) => {
      post({ type: "thema:key", key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey })
    }

    document.addEventListener("click", onClick, true)
    window.addEventListener("message", onMessage)
    window.addEventListener("keydown", onKey)
    post({ type: "thema:ready" })
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("message", onMessage)
      window.removeEventListener("keydown", onKey)
      style.remove()
    }
  }, [origin, router])

  return null
}
