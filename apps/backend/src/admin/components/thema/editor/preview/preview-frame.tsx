import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { PREVIEW_CSS } from "./preview-css"
import { ThemePreview, type PreviewCtx } from "./theme-preview"

// Cores e formas que os realces do editor (borda de seleção, barra flutuante) usam dentro do quadro.
// Vêm das variáveis do próprio painel, então acompanham o tema claro e escuro. Se alguma faltar, vale o padrão.
const CHROME_FROM_ADMIN: [string, string, string][] = [
  ["--color-accent", "--bg-interactive", "#3b82f6"],
  ["--color-on-accent", "--fg-on-color", "#ffffff"],
  ["--color-bg", "--bg-base", "#ffffff"],
  ["--color-text", "--fg-base", "#030712"],
  ["--color-surface", "--bg-component", "#f4f4f5"],
  ["--shadow-pop", "--elevation-flyout", "0 8px 24px rgba(0,0,0,.18)"],
]

interface Props {
  ctx: PreviewCtx
  mobile: boolean
  /** Teclas pressionadas dentro do quadro também precisam chegar aos atalhos do editor. */
  onKeyDown?: (e: KeyboardEvent) => void
  /** Seção a mostrar ao selecionar pela árvore. */
  scrollToSectionId?: string | null
}

const BLANK =
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body></body></html>'

/**
 * A vitrine de teste vive num iframe para ter largura de janela de verdade (o modo celular funciona com media queries),
 * mas é desenhada pelo React do próprio painel (portal), então atualiza a cada edição sem recarregar nada.
 */
export const PreviewFrame = ({ ctx, mobile, onKeyDown, scrollToSectionId }: Props) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [mount, setMount] = useState<HTMLElement | null>(null)
  const keyRef = useRef(onKeyDown)
  keyRef.current = onKeyDown

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) {
      return
    }
    const setup = () => {
      const doc = iframe.contentDocument
      if (!doc || !doc.body) {
        return
      }
      if (!doc.getElementById("pv-style")) {
        const style = doc.createElement("style")
        style.id = "pv-style"
        style.textContent = PREVIEW_CSS
        doc.head.appendChild(style)
        const computed = getComputedStyle(document.documentElement)
        for (const [name, adminVar, fallback] of CHROME_FROM_ADMIN) {
          doc.documentElement.style.setProperty(name, computed.getPropertyValue(adminVar).trim() || fallback)
        }
        doc.documentElement.style.setProperty("--radius-sm", "6px")
        doc.documentElement.style.setProperty("--radius-pill", "999px")
        doc.documentElement.style.setProperty("--font-sans", "Inter, system-ui, sans-serif")
        doc.addEventListener("keydown", (e) => keyRef.current?.(e))
      }
      setMount(doc.body)
    }
    // O iframe de srcDoc pode já ter carregado quando o efeito roda.
    if (iframe.contentDocument?.readyState === "complete" && iframe.contentDocument.body) {
      setup()
    }
    iframe.addEventListener("load", setup)
    return () => iframe.removeEventListener("load", setup)
  }, [])

  useEffect(() => {
    if (!scrollToSectionId || !mount) {
      return
    }
    mount.ownerDocument
      .getElementById(`sec-${scrollToSectionId}`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [scrollToSectionId, mount])

  return (
    <div className="bg-ui-bg-subtle flex h-full w-full justify-center overflow-hidden">
      <iframe
        ref={iframeRef}
        title="Pré-visualização da loja"
        srcDoc={BLANK}
        data-mobile={mobile || undefined}
        className={`bg-ui-bg-base h-full border-0 transition-[width] duration-200 motion-reduce:transition-none ${
          mobile ? "w-[390px] max-w-full" : "w-full"
        }`}
      />
      {mount ? createPortal(<ThemePreview ctx={ctx} />, mount) : null}
    </div>
  )
}
