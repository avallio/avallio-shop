import { useEffect, useRef, useState } from "react"
import type { Selection } from "../../../../../lib/thema/types"
import { STOREFRONT_URL } from "../../../../lib/thema/api"

interface Props {
  /** Token do rascunho gravado em /admin/thema/preview. */
  token: string
  templateKey: string
  mobile: boolean
  /** Sobe a cada rascunho gravado: a loja recarrega os dados sem perder a rolagem. */
  version: number
  inspector: boolean
  selection: Selection | null
  onSelect?: (sel: Selection) => void
  /** Teclas pressionadas dentro do quadro também precisam chegar aos atalhos do editor. */
  onKeyDown?: (e: KeyboardEvent) => void
  scrollToSectionId?: string | null
}

type Inbound =
  | { type: "thema:ready" }
  | { type: "thema:select"; sectionId: string; blockId?: string }
  | { type: "thema:key"; key: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }

/** Endereço da página de prévia da loja. Sem país e idioma: o middleware da vitrine completa e mantém a query. */
export const previewUrl = (token: string, templateKey: string) =>
  `${STOREFRONT_URL}/thema-preview?token=${encodeURIComponent(token)}&template=${encodeURIComponent(templateKey)}&origin=${encodeURIComponent(window.location.origin)}`

/**
 * A loja de verdade dentro do editor: um iframe com a página /thema-preview da vitrine desenhando o rascunho.
 * A conversa com a página é por postMessage, sempre restrita ao endereço da vitrine.
 */
export const LivePreviewFrame = ({
  token,
  templateKey,
  mobile,
  version,
  inspector,
  selection,
  onSelect,
  onKeyDown,
  scrollToSectionId,
}: Props) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const pending = useRef<object[]>([])
  const handlers = useRef({ onSelect, onKeyDown })
  handlers.current = { onSelect, onKeyDown }
  const storeOrigin = new URL(STOREFRONT_URL).origin

  const post = (message: object) => {
    const win = iframeRef.current?.contentWindow
    if (!ready || !win) {
      pending.current.push(message)
      return
    }
    win.postMessage(message, storeOrigin)
  }

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== storeOrigin || e.source !== iframeRef.current?.contentWindow) {
        return
      }
      const data = e.data as Inbound
      if (data?.type === "thema:ready") {
        setReady(true)
      } else if (data?.type === "thema:select") {
        handlers.current.onSelect?.({ sectionId: data.sectionId, blockId: data.blockId })
      } else if (data?.type === "thema:key") {
        // Só o que os atalhos do editor leem. Sem alvo: a página da loja cuida dos próprios campos.
        handlers.current.onKeyDown?.({
          key: data.key,
          ctrlKey: data.ctrlKey,
          metaKey: data.metaKey,
          shiftKey: data.shiftKey,
          altKey: data.altKey,
          target: null,
          preventDefault: () => undefined,
        } as unknown as KeyboardEvent)
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [storeOrigin])

  // A página avisou que está pronta: manda o que ficou na fila e o estado atual.
  useEffect(() => {
    if (!ready) {
      return
    }
    const win = iframeRef.current?.contentWindow
    if (!win) {
      return
    }
    for (const m of pending.current.splice(0)) {
      win.postMessage(m, storeOrigin)
    }
    win.postMessage({ type: "thema:inspect", inspect: inspector }, storeOrigin)
    win.postMessage({ type: "thema:selection", sectionId: selection?.sectionId, blockId: selection?.blockId }, storeOrigin)
  }, [ready])

  const first = useRef(true)
  useEffect(() => {
    // A primeira versão já veio no carregamento do iframe; as seguintes pedem uma atualização dos dados.
    if (first.current) {
      first.current = false
      return
    }
    post({ type: "thema:refresh" })
  }, [version])

  useEffect(() => {
    post({ type: "thema:inspect", inspect: inspector })
  }, [inspector])

  useEffect(() => {
    post({ type: "thema:selection", sectionId: selection?.sectionId, blockId: selection?.blockId })
  }, [selection?.sectionId, selection?.blockId])

  useEffect(() => {
    if (scrollToSectionId) {
      post({ type: "thema:scroll", sectionId: scrollToSectionId })
    }
  }, [scrollToSectionId])

  // Trocar de modelo de página recarrega o iframe com a nova página.
  const [src] = useState(() => previewUrl(token, templateKey))
  useEffect(() => {
    const iframe = iframeRef.current
    if (iframe && iframe.src && !iframe.src.includes(`template=${encodeURIComponent(templateKey)}`)) {
      setReady(false)
      iframe.src = previewUrl(token, templateKey)
    }
  }, [token, templateKey])

  return (
    <div className="bg-ui-bg-subtle flex h-full w-full justify-center overflow-hidden">
      <iframe
        ref={iframeRef}
        title="Pré-visualização da loja"
        src={src}
        data-mobile={mobile || undefined}
        className={`bg-ui-bg-base h-full border-0 transition-[width] duration-200 motion-reduce:transition-none ${
          mobile ? "w-[390px] max-w-full" : "w-full"
        }`}
      />
    </div>
  )
}
